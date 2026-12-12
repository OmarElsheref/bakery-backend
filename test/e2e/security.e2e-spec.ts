import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  Query,
  type INestApplication,
} from '@nestjs/common';
import { ConfigModule, ConfigService, type ConfigType } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { IsArray, IsString } from 'class-validator';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { Writable } from 'node:stream';
import { request as nodeRequest } from 'node:http';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { securityConfig } from '../../src/config/security.config.js';
import { appConfig, createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { loggingConfig } from '../../src/config/logging.config.js';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { validateEnvironment } from '../../src/config/env.validation.js';
import { LoggingInfrastructureModule } from '../../src/infrastructure/logging/logging.module.js';
import { SecurityInfrastructureModule } from '../../src/infrastructure/security/security.module.js';
import {
  applySecurityApplicationSettings,
  installSecurityMiddlewares,
} from '../../src/infrastructure/security/security.setup.js';
import { ApplicationLoggerService } from '../../src/infrastructure/logging/application-logger.service.js';

class ScalarQueryDto {
  @IsString()
  tag!: string;
}

class ArrayQueryDto {
  @IsArray()
  @IsString({ each: true })
  tag!: string[];
}

@Controller('security-test')
class SecurityTestController {
  @Get('ok')
  ok() {
    return { ok: true };
  }

  @Get('client-error')
  clientError(): never {
    throw new BadRequestException('private route exception detail');
  }

  @Get('scalar')
  @Throttle({ short: { limit: 20, ttl: 60_000 } })
  scalar(@Query() query: ScalarQueryDto) {
    return query;
  }

  @Get('array')
  @Throttle({ short: { limit: 20, ttl: 60_000 } })
  array(@Query() query: ArrayQueryDto) {
    return query;
  }

  @Get('limited')
  limited() {
    return { allowed: true };
  }

  @Get('override-limited')
  @Throttle({ short: { limit: 1, ttl: 60_000 } })
  overrideLimited() {
    return { allowed: true };
  }

  @Post('json')
  json(@Body() body: unknown) {
    return body;
  }

  @Post('form')
  form(@Body() body: unknown) {
    return body;
  }
}

const environmentValues = {
  NODE_ENV: Environment.Test,
  APP_NAME: 'Security E2E Bakery',
  APP_HOST: '127.0.0.1',
  APP_PORT: '3000',
  API_PREFIX: 'api',
  API_VERSION: '1',
  LOG_LEVEL: 'trace',
  LOG_PRETTY: 'false',
  LOG_HTTP_REQUESTS: 'true',
  LOG_SLOW_REQUEST_THRESHOLD_MS: '1000',
  SECURITY_HELMET_ENABLED: 'true',
  CORS_ENABLED: 'true',
  CORS_ALLOWED_ORIGINS: 'http://localhost:4200, http://localhost:3001',
  CORS_CREDENTIALS: 'true',
  CORS_MAX_AGE_SECONDS: '600',
  RATE_LIMIT_ENABLED: 'true',
  RATE_LIMIT_SHORT_TTL_MS: '60000',
  RATE_LIMIT_SHORT_MAX: '3',
  RATE_LIMIT_MEDIUM_TTL_MS: '60000',
  RATE_LIMIT_MEDIUM_MAX: '100',
  RATE_LIMIT_LONG_TTL_MS: '3600000',
  RATE_LIMIT_LONG_MAX: '1000',
  REQUEST_JSON_LIMIT_BYTES: '128',
  REQUEST_URLENCODED_LIMIT_BYTES: '64',
  REQUEST_URLENCODED_PARAMETER_LIMIT: '2',
  TRUST_PROXY: 'false',
} as const;

const environmentKeys = Object.keys(environmentValues) as Array<
  keyof typeof environmentValues
>;

let serializedLogs = '';
const logDestination = new Writable({
  write(chunk: Buffer, _encoding, callback) {
    serializedLogs += chunk.toString('utf8');
    callback();
  },
});

function getRequestId(response: {
  headers: Record<string, string | string[] | undefined>;
  body: unknown;
}): string {
  const requestId = response.headers['x-request-id'];
  if (typeof requestId !== 'string') {
    throw new Error('Expected a server-generated X-Request-ID header.');
  }
  expect(response.body).toMatchObject({ meta: { requestId } });
  return requestId;
}

function parseLogs(): Array<Record<string, unknown>> {
  return serializedLogs
    .split(/\r?\n/u)
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

async function postChunkedOversizedPayload(
  port: number,
): Promise<{ statusCode: number; body: Record<string, unknown>; requestId?: string }> {
  return new Promise((resolve, reject) => {
    const outgoing = nodeRequest(
      {
        host: '127.0.0.1',
        port,
        path: '/api/v1/security-test/json',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Transfer-Encoding': 'chunked',
        },
      },
      (incoming) => {
        let rawBody = '';
        incoming.setEncoding('utf8');
        incoming.on('data', (chunk: string) => {
          rawBody += chunk;
        });
        incoming.on('end', () => {
          try {
            resolve({
              statusCode: incoming.statusCode ?? 0,
              body: JSON.parse(rawBody) as Record<string, unknown>,
              requestId: incoming.headers['x-request-id'],
            });
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    outgoing.on('error', reject);
    outgoing.write('{"payload":"');
    outgoing.write('x'.repeat(96));
    outgoing.end('x'.repeat(96) + '"}');
  });
}

describe('global HTTP security infrastructure (e2e)', () => {
  let app: INestApplication;
  let originalEnvironment: Map<
    (typeof environmentKeys)[number],
    string | undefined
  >;
  let port: number;

  beforeAll(async () => {
    originalEnvironment = new Map(
      environmentKeys.map((key) => [key, process.env[key]] as const),
    );
    Object.assign(process.env, environmentValues);

    const testingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          cache: true,
          ignoreEnvFile: true,
          envFilePath: [],
          skipProcessEnv: true,
          load: [appConfig, loggingConfig, securityConfig],
        }),
        RequestContextModule,
        LoggingInfrastructureModule.register(logDestination),
        SecurityInfrastructureModule.register(),
      ],
      controllers: [SecurityTestController],
      providers: GLOBAL_HTTP_PROVIDERS,
    }).compile();

    const security = testingModule
      .get<ConfigService>(ConfigService)
      .getOrThrow<ConfigType<typeof securityConfig>>('security');
    app = testingModule.createNestApplication<NestExpressApplication>({
      bufferLogs: true,
      bodyParser: false,
    });
    app.useLogger(app.get(NestPinoLogger));
    applySecurityApplicationSettings(app, security);
    installRequestContextMiddleware(app);
    installSecurityMiddlewares(
      app,
      security,
      app.get(ApplicationLoggerService),
    );
    configureApi(app, createAppConfiguration(validateEnvironment(process.env)));
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address();
    if (address === null || typeof address === 'string') {
      throw new Error('Expected the security e2e server to bind a TCP port.');
    }
    port = address.port;
  });

  beforeEach(() => {
    serializedLogs = '';
  });

  afterAll(async () => {
    await app?.close();
    for (const key of environmentKeys) {
      const value = originalEnvironment.get(key);
      if (value === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = value;
      }
    }
  });

  it('sets the intended Helmet headers without exposing framework details or forcing local HTTPS', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/ok')
      .expect(200);

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['referrer-policy']).toBe('no-referrer');
    expect(response.headers['cross-origin-resource-policy']).toBe('same-origin');
    expect(response.headers['content-security-policy']).toContain("default-src 'self'");
    expect(response.headers['content-security-policy']).not.toContain(
      'upgrade-insecure-requests',
    );
    expect(response.headers['strict-transport-security']).toBeUndefined();
    expect(response.body.data).toEqual({ ok: true });
  });

  it('allows exact configured origins and returns credential and exposed-header policy', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/ok')
      .set('Origin', 'http://localhost:4200')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:4200',
    );
    expect(response.headers['access-control-allow-credentials']).toBe('true');
    expect(response.headers['access-control-expose-headers']).toContain(
      'X-Request-ID',
    );
    expect(response.headers.vary).toContain('Origin');
  });

  it('supports requests without Origin and handles preflight before rate limiting', async () => {
    const serverRequest = await request(app.getHttpServer())
      .get('/api/v1/security-test/ok')
      .expect(200);
    expect(serverRequest.headers['access-control-allow-origin']).toBeUndefined();

    const preflight = await request(app.getHttpServer())
      .options('/api/v1/security-test/limited')
      .set('Origin', 'http://localhost:3001')
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'content-type,authorization')
      .expect(204);
    expect(preflight.headers['access-control-allow-origin']).toBe(
      'http://localhost:3001',
    );
    expect(preflight.headers['access-control-allow-methods']).toContain('GET');
    expect(preflight.headers['x-request-id']).toBeTruthy();
    expect(preflight.headers['access-control-expose-headers']).toContain(
      'Retry-After',
    );
  });

  it('rejects untrusted origins without granting CORS and keeps the bilingual request ID contract', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/ok')
      .set('Origin', 'https://shop.example.invalid.attacker.test')
      .expect(403);
    const requestId = getRequestId(response);

    expect(response.body).toMatchObject({
      success: false,
      statusCode: 403,
      errorCode: 'CORS_ORIGIN_NOT_ALLOWED',
      message: {
        en: 'The request origin is not allowed',
        ar: expect.any(String),
      },
    });
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
    expect(response.headers['x-request-id']).toBe(requestId);
    expect(JSON.stringify(response.body)).not.toContain('attacker.test');
  });

  it('preserves CORS headers on a normal bilingual route error', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/client-error')
      .set('Origin', 'http://localhost:4200')
      .expect(400);

    getRequestId(response);
    expect(response.headers['access-control-allow-origin']).toBe(
      'http://localhost:4200',
    );
    expect(JSON.stringify(response.body)).not.toContain(
      'private route exception detail',
    );
  });

  it('enforces all global named limits and ignores untrusted forwarded addresses', async () => {
    for (let index = 0; index < 3; index += 1) {
      await request(app.getHttpServer())
        .get('/api/v1/security-test/limited')
        .set('X-Forwarded-For', `198.51.100.${index + 1}`)
        .expect(200);
    }

    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/limited')
      .set('X-Forwarded-For', '203.0.113.77')
      .expect(429);
    const requestId = getRequestId(response);

    expect(response.body).toMatchObject({
      success: false,
      statusCode: 429,
      errorCode: 'TOO_MANY_REQUESTS',
      message: { en: expect.any(String), ar: expect.any(String) },
    });
    expect(Number(response.headers['retry-after'])).toBeGreaterThan(0);
    expect(response.headers['x-request-id']).toBe(requestId);
  });

  it('supports endpoint-specific named policy overrides', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/security-test/override-limited')
      .expect(200);
    const response = await request(app.getHttpServer())
      .get('/api/v1/security-test/override-limited')
      .expect(429);
    expect(response.body.errorCode).toBe('TOO_MANY_REQUESTS');
    expect(Number(response.headers['retry-after'])).toBeGreaterThan(0);
  });

  it('accepts JSON within limits and returns safe 413, 400, and 415 errors for invalid bodies', async () => {
    const valid = await request(app.getHttpServer())
      .post('/api/v1/security-test/json')
      .send({ name: 'cake' })
      .expect(201);
    expect(valid.body.data).toEqual({ name: 'cake' });

    const oversized = await request(app.getHttpServer())
      .post('/api/v1/security-test/json')
      .send({ secret: 'do-not-log-' + 'x'.repeat(200) })
      .expect(413);
    getRequestId(oversized);
    expect(oversized.body.errorCode).toBe('PAYLOAD_TOO_LARGE');
    expect(JSON.stringify(oversized.body)).not.toContain('do-not-log');

    const malformed = await request(app.getHttpServer())
      .post('/api/v1/security-test/json')
      .set('Content-Type', 'application/json')
      .send('{"name":')
      .expect(400);
    getRequestId(malformed);
    expect(malformed.body.errorCode).toBe('BAD_REQUEST');

    const unsupportedEncoding = await request(app.getHttpServer())
      .post('/api/v1/security-test/json')
      .set('Content-Type', 'application/json')
      .set('Content-Encoding', 'gzip')
      .send('{"name":"cake"}')
      .expect(415);
    getRequestId(unsupportedEncoding);
    expect(unsupportedEncoding.body.errorCode).toBe('UNSUPPORTED_MEDIA_TYPE');
  });

  it('rejects oversized chunked JSON without a Content-Length header', async () => {
    const response = await postChunkedOversizedPayload(port);
    expect(response.statusCode).toBe(413);
    expect(response.body).toMatchObject({
      success: false,
      errorCode: 'PAYLOAD_TOO_LARGE',
    });
    expect(response.requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    expect(response.body).toMatchObject({
      meta: { requestId: response.requestId },
    });
  });

  it('bounds URL-encoded size and parameter counts', async () => {
    const oversized = await request(app.getHttpServer())
      .post('/api/v1/security-test/form')
      .type('form')
      .send({ note: 'x'.repeat(100) })
      .expect(413);
    getRequestId(oversized);
    expect(oversized.body.errorCode).toBe('PAYLOAD_TOO_LARGE');

    const tooMany = await request(app.getHttpServer())
      .post('/api/v1/security-test/form')
      .set('Content-Type', 'application/x-www-form-urlencoded')
      .send('first=1&second=2&third=3')
      .expect(413);
    getRequestId(tooMany);
    expect(tooMany.body.errorCode).toBe('PAYLOAD_TOO_LARGE');
  });

  it('rejects repeated scalar, unexpected, and nested query keys while allowing declared arrays', async () => {
    const repeatedScalar = await request(app.getHttpServer())
      .get('/api/v1/security-test/scalar?tag=cake&tag=tart')
      .expect(400);
    expect(repeatedScalar.body.errorCode).toBe('VALIDATION_ERROR');

    const repeatedArray = await request(app.getHttpServer())
      .get('/api/v1/security-test/array?tag=cake&tag=tart')
      .expect(200);
    expect(repeatedArray.body.data.tag).toEqual(['cake', 'tart']);

    for (const query of [
      '?unknown=value',
      '?tag%5B0%5D=cake',
      '?__proto__=polluted',
    ]) {
      const rejected = await request(app.getHttpServer())
        .get('/api/v1/security-test/scalar' + query)
        .expect(400);
      expect(rejected.body.errorCode).toBe('VALIDATION_ERROR');
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it('associates early security logs with the request ID and does not log raw origin or payload data', async () => {
    const blocked = await request(app.getHttpServer())
      .get('/api/v1/security-test/ok')
      .set('Origin', 'https://private-origin.example.test')
      .expect(403);
    const blockedId = getRequestId(blocked);

    const oversized = await request(app.getHttpServer())
      .post('/api/v1/security-test/json')
      .send({ marker: 'private-payload-marker-' + 'a'.repeat(200) })
      .expect(413);
    const payloadId = getRequestId(oversized);

    const rateLimited = await request(app.getHttpServer())
      .get('/api/v1/security-test/limited')
      .set('X-Forwarded-For', '192.0.2.201')
      .expect(429);
    const rateLimitedId = getRequestId(rateLimited);

    const logs = parseLogs();
    expect(logs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          event: 'security.cors.rejected',
          requestId: blockedId,
        }),
        expect.objectContaining({
          event: 'security.payload.rejected',
          requestId: payloadId,
        }),
        expect.objectContaining({
          event: 'security.rate_limit.exceeded',
          requestId: rateLimitedId,
        }),
      ]),
    );
    expect(serializedLogs).not.toContain('private-origin.example.test');
    expect(serializedLogs).not.toContain('private-payload-marker');
    expect(serializedLogs).not.toContain('192.0.2.201');
  });
});
