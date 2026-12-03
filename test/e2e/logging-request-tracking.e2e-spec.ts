import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Sse,
  type INestApplication,
  type MessageEvent,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { Writable } from 'node:stream';
import { Test } from '@nestjs/testing';
import { of, type Observable } from 'rxjs';
import request from 'supertest';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { RequestId } from '../../src/common/decorators/request-id.decorator.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { configureApi } from '../../src/config/configure-api.js';
import { appConfig } from '../../src/config/app.config.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { loggingConfig } from '../../src/config/logging.config.js';
import { validateEnvironment } from '../../src/config/env.validation.js';
import { ApplicationLoggerService } from '../../src/infrastructure/logging/application-logger.service.js';
import { LoggingInfrastructureModule } from '../../src/infrastructure/logging/logging.module.js';

const environmentKeys = [
  'NODE_ENV',
  'APP_NAME',
  'APP_HOST',
  'APP_PORT',
  'API_PREFIX',
  'API_VERSION',
  'LOG_LEVEL',
  'LOG_PRETTY',
  'LOG_HTTP_REQUESTS',
  'LOG_SLOW_REQUEST_THRESHOLD_MS',
] as const;

let serializedLogs = '';

const logDestination = new Writable({
  write(chunk: Buffer, _encoding, callback) {
    serializedLogs += chunk.toString('utf8');
    callback();
  },
});

@Controller('logging-test')
class LoggingTestController {
  constructor(private readonly logger: ApplicationLoggerService) { }

  @Get('ok')
  ok(@RequestId() requestId: string): object {
    this.logger.info(
      {
        event: 'test.request.succeeded',
        password: 'private-password-value',
        details: { refreshToken: 'private-refresh-token', safeCount: 3 },
        body: { note: 'raw-request-body-value' },
        headers: { authorization: 'raw-request-header-value' },
      },
      'Logging test request succeeded',
      LoggingTestController.name,
    );
    return { requestId };
  }

  @Get('async/:label')
  async asyncContext(
    @Param('label') label: string,
    @RequestId() requestId: string,
  ): Promise<object> {
    await new Promise<void>((resolve) =>
      setTimeout(resolve, label === 'first' ? 10 : 1),
    );
    this.logger.info(
      { event: 'test.async.context', label },
      'Async request context verified',
      LoggingTestController.name,
    );
    return { label, requestId };
  }

  @Get('client-error')
  clientError(): never {
    throw new BadRequestException('private client error details');
  }

  @Get('unexpected-error')
  unexpectedError(): never {
    throw new Error('password=private-exception-secret');
  }

  @Get('slow')
  async slow(): Promise<object> {
    await new Promise<void>((resolve) => setTimeout(resolve, 30));
    return { done: true };
  }

  @Sse('events')
  events(): Observable<MessageEvent> {
    return of({ data: 'event payload' });
  }
}

function parseLogs(): Array<Record<string, unknown>> {
  return serializedLogs
    .split(/\r?\n/u)
    .filter((line) => line.length > 0)
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

async function flushLogDestination(): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 25));
}

function getResponseRequestId(response: {
  header: Record<string, string | string[] | undefined>;
  body: unknown;
}): string {
  const requestId = response.header['x-request-id'];
  if (typeof requestId !== 'string') {
    throw new Error('Expected a server-generated X-Request-ID header.');
  }
  expect(response.body).toMatchObject({ meta: { requestId } });
  return requestId;
}

describe('structured logging and request tracking (e2e)', () => {
  let app: INestApplication;
  let originalEnvironment: Map<
    (typeof environmentKeys)[number],
    string | undefined
  >;

  beforeAll(async () => {
    originalEnvironment = new Map(
      environmentKeys.map((key) => [key, process.env[key]] as const),
    );
    Object.assign(process.env, {
      NODE_ENV: Environment.Test,
      APP_NAME: 'Logging E2E Bakery',
      APP_HOST: '127.0.0.1',
      APP_PORT: '3000',
      API_PREFIX: 'api',
      API_VERSION: '1',
      LOG_LEVEL: 'trace',
      LOG_PRETTY: 'false',
      LOG_HTTP_REQUESTS: 'true',
      LOG_SLOW_REQUEST_THRESHOLD_MS: '10',
    });

    const testingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          cache: true,
          ignoreEnvFile: true,
          envFilePath: [],
          skipProcessEnv: true,
          load: [appConfig, loggingConfig],
        }),
        RequestContextModule,
        LoggingInfrastructureModule.register(logDestination),
      ],
      controllers: [LoggingTestController],
      providers: GLOBAL_HTTP_PROVIDERS,
    }).compile();

    app = testingModule.createNestApplication({ bufferLogs: true });
    app.useLogger(app.get(NestPinoLogger));
    installRequestContextMiddleware(app);
    configureApi(app, createAppConfiguration(validateEnvironment(process.env)));
    await app.init();
  });

  beforeEach(async () => {
    await flushLogDestination();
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

  it('returns one server ID in the response header, body, decorator, and logs', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/logging-test/ok?access_token=query-secret-value')
      .set('x-request-id', 'client-chosen-id')
      .set('authorization', 'Bearer header-secret-value');
    expect(response.status).toBe(200);
    const requestId = getResponseRequestId(response);

    expect(requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    expect(requestId).not.toBe('client-chosen-id');
    expect(response.body.data.requestId).toBe(requestId);
    await flushLogDestination();

    const logs = parseLogs();
    const appLogs = logs.filter((log) => log.requestId === requestId);
    expect(
      appLogs.filter((log) => log.event === 'test.request.succeeded'),
    ).toHaveLength(1);
    expect(
      appLogs.filter((log) => log.event === 'http.request.completed'),
    ).toHaveLength(1);
    const applicationRecord = appLogs.find(
      (log) => log.event === 'test.request.succeeded',
    );
    expect(applicationRecord).toMatchObject({
      service: 'Logging E2E Bakery',
      environment: 'test',
      context: 'LoggingTestController',
      event: 'test.request.succeeded',
    });
    expect(applicationRecord?.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
    const rawApplicationRecord = serializedLogs
      .split(/\r?\n/u)
      .find((line) => line.includes('"event":"test.request.succeeded"'));
    expect(rawApplicationRecord?.match(/"service"/gu)).toHaveLength(1);
    expect(rawApplicationRecord?.match(/"requestId"/gu)).toHaveLength(1);
    expect(appLogs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          event: 'http.request.completed',
          method: 'GET',
          path: '/api/v1/logging-test/ok',
          statusCode: 200,
          outcome: 'completed',
        }),
      ]),
    );
    expect(JSON.stringify(appLogs)).not.toContain('query-secret-value');
    expect(JSON.stringify(appLogs)).not.toContain('header-secret-value');
    expect(JSON.stringify(appLogs)).not.toContain('private-password-value');
    expect(JSON.stringify(appLogs)).not.toContain('private-refresh-token');
    expect(JSON.stringify(appLogs)).not.toContain('raw-request-body-value');
    expect(JSON.stringify(appLogs)).not.toContain('raw-request-header-value');
  });

  it('keeps request IDs isolated across overlapping asynchronous work', async () => {
    const [first, second] = await Promise.all([
      request(app.getHttpServer()).get('/api/v1/logging-test/async/first'),
      request(app.getHttpServer()).get('/api/v1/logging-test/async/second'),
    ]);
    const firstId = getResponseRequestId(first);
    const secondId = getResponseRequestId(second);
    expect(firstId).not.toBe(secondId);
    expect(first.body.data).toEqual({ label: 'first', requestId: firstId });
    expect(second.body.data).toEqual({ label: 'second', requestId: secondId });
    await flushLogDestination();

    const asyncLogs = parseLogs().filter(
      (log) => log.event === 'test.async.context',
    );
    expect(asyncLogs).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ label: 'first', requestId: firstId }),
        expect.objectContaining({ label: 'second', requestId: secondId }),
      ]),
    );
  });

  it('includes request IDs in bilingual errors without exposing exception data', async () => {
    const badRequest = await request(app.getHttpServer())
      .get('/api/v1/logging-test/client-error')
      .expect(400);
    const badRequestId = getResponseRequestId(badRequest);
    expect(badRequest.body.success).toBe(false);
    expect(JSON.stringify(badRequest.body)).not.toContain(
      'private client error',
    );

    const unexpected = await request(app.getHttpServer())
      .get('/api/v1/logging-test/unexpected-error')
      .expect(500);
    const unexpectedId = getResponseRequestId(unexpected);
    expect(unexpected.body.success).toBe(false);
    expect(JSON.stringify(unexpected.body)).not.toContain(
      'private-exception-secret',
    );
    await flushLogDestination();

    const logs = parseLogs();
    expect(
      logs.find(
        (log) =>
          log.event === 'http.request.completed' &&
          log.requestId === badRequestId,
      ),
    ).toMatchObject({ level: 'warn', statusCode: 400 });
    expect(
      logs.find(
        (log) =>
          log.event === 'http.exception.unexpected' &&
          log.requestId === unexpectedId,
      ),
    ).toMatchObject({ level: 'error', exceptionType: 'Error' });
    expect(
      logs.find(
        (log) =>
          log.event === 'http.request.completed' &&
          log.requestId === unexpectedId,
      ),
    ).toMatchObject({ level: 'error', statusCode: 500 });
    expect(JSON.stringify(logs)).not.toContain('private-exception-secret');
  });

  it('adds a request ID to not-found responses and keeps slow and stream events distinct', async () => {
    const notFound = await request(app.getHttpServer())
      .get('/api/v1/does-not-exist?token=not-found-query-secret')
      .expect(404);
    const notFoundId = getResponseRequestId(notFound);
    const slow = await request(app.getHttpServer())
      .get('/api/v1/logging-test/slow')
      .expect(200);
    const slowId = getResponseRequestId(slow);
    const stream = await request(app.getHttpServer())
      .get('/api/v1/logging-test/events')
      .expect(200);
    const streamId = stream.headers['x-request-id'];
    expect(streamId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    await flushLogDestination();

    const logs = parseLogs();
    expect(
      logs.find(
        (log) =>
          log.event === 'http.request.completed' &&
          log.requestId === notFoundId,
      ),
    ).toMatchObject({ level: 'warn', statusCode: 404 });
    expect(
      logs.find(
        (log) =>
          log.event === 'http.request.completed' && log.requestId === slowId,
      ),
    ).toMatchObject({ level: 'warn', slow: true, statusCode: 200 });
    expect(stream.text).toContain('event payload');
    expect(
      logs.find(
        (log) =>
          log.event === 'http.stream.completed' && log.requestId === streamId,
      ),
    ).toMatchObject({ stream: true, slow: false });
    expect(JSON.stringify(logs)).not.toContain('not-found-query-secret');
  });
});
