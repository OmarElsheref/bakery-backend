import {
  Controller,
  Get,
  Head,
  Header,
  HttpCode,
  HttpStatus,
  Post,
  Redirect,
  Res,
  Sse,
  StreamableFile,
  type INestApplication,
  type MessageEvent,
} from '@nestjs/common';
import type { Response as ExpressResponse } from 'express';
import { Test } from '@nestjs/testing';
import { Readable } from 'node:stream';
import { of, type Observable } from 'rxjs';
import request from 'supertest';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { ResponseMessage } from '../../src/common/decorators/response-message.decorator.js';
import { SkipTransform } from '../../src/common/decorators/skip-transform.decorator.js';
import { SUCCESS_MESSAGES } from '../../src/common/constants/success-messages.constant.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { validateEnvironment } from '../../src/config/env.validation.js';

const controllerMessage = {
  en: 'Controller response',
  ar: 'استجابة المتحكم',
};
const methodMessage = {
  en: 'Specific method response',
  ar: 'استجابة خاصة بالطريقة',
};

@Controller('response-test')
class ResponseFormattingController {
  @Get('object')
  object(): object {
    return { id: 1, name: 'Tart' };
  }

  @Post('created')
  created(): object {
    return { id: 2 };
  }

  @Post('accepted')
  @HttpCode(HttpStatus.ACCEPTED)
  @Header('x-response-owner', 'interceptor-preserved')
  accepted(): boolean {
    return false;
  }

  @Get('custom-message')
  @ResponseMessage(methodMessage)
  customMessage(): string {
    return 'localized';
  }

  @Get('undefined')
  undefinedValue(): undefined {
    return undefined;
  }

  @Get('null')
  nullValue(): null {
    return null;
  }

  @Get('zero')
  zero(): number {
    return 0;
  }

  @Get('empty-array')
  emptyArray(): readonly never[] {
    return [];
  }

  @Get('business-shaped')
  businessShaped(): object {
    return {
      success: false,
      data: 'ordinary domain data',
      message: 'ordinary domain message',
      meta: { note: 'domain metadata' },
    };
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Get('no-content')
  noContent(): object {
    return { mustNotBeSent: true };
  }

  @HttpCode(HttpStatus.RESET_CONTENT)
  @Get('reset-content')
  resetContent(): object {
    return { mustNotBeSent: true };
  }

  @HttpCode(HttpStatus.NOT_MODIFIED)
  @Get('not-modified')
  notModified(): object {
    return { mustNotBeSent: true };
  }

  @Head('head')
  head(): object {
    return { mustNotBeSent: true };
  }

  @Redirect('/fallback', HttpStatus.FOUND)
  @Get('redirect')
  redirect(): { url: string } {
    return { url: '/redirect-target' };
  }

  @Get('file')
  file(): StreamableFile {
    return new StreamableFile(Buffer.from('file contents'), {
      type: 'text/plain',
      disposition: 'attachment; filename="report.txt"',
    });
  }

  @Get('binary')
  binary(@Res() response: ExpressResponse): void {
    response
      .type('application/octet-stream')
      .send(Buffer.from('raw binary bytes'));
  }

  @Get('skip')
  @SkipTransform()
  skip(): object {
    return { unwrapped: true };
  }

  @Get('stream')
  @SkipTransform()
  stream(): Readable {
    return Readable.from(['stream contents']);
  }

  @Get('manual-response')
  manualResponse(@Res() response: ExpressResponse): void {
    response
      .status(HttpStatus.ACCEPTED)
      .setHeader('x-manual-response', 'preserved')
      .json({ manual: true });
  }

  @Get('passthrough-response')
  passthroughResponse(
    @Res({ passthrough: true }) response: ExpressResponse,
  ): object {
    response.setHeader('x-passthrough-response', 'preserved');
    return { passthrough: true };
  }

  @Sse('events')
  events(): Observable<MessageEvent> {
    return of({ data: 'event payload' });
  }
}

@ResponseMessage(controllerMessage)
@Controller('controller-message-test')
class ControllerMessageTestController {
  @Get('default')
  defaultMessage(): string {
    return 'controller level';
  }

  @Get('override')
  @ResponseMessage(methodMessage)
  methodOverride(): string {
    return 'method level';
  }
}

describe('Global bilingual response formatting (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [
        ResponseFormattingController,
        ControllerMessageTestController,
      ],
      providers: GLOBAL_HTTP_PROVIDERS,
      imports: [RequestContextModule],
    }).compile();

    app = testingModule.createNestApplication();
    configureApi(
      app,
      createAppConfiguration(
        validateEnvironment({
          NODE_ENV: Environment.Test,
          APP_NAME: 'Response Formatting Test',
          APP_HOST: '127.0.0.1',
          APP_PORT: '3000',
          API_PREFIX: 'api',
          API_VERSION: '1',
        }),
      ),
    );
    installRequestContextMiddleware(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('wraps GET object responses with the bilingual default and metadata', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/response-test/object?access_token=private')
      .expect(200);

    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
      message: SUCCESS_MESSAGES.DEFAULT,
      data: { id: 1, name: 'Tart' },
      meta: { path: '/api/v1/response-test/object' },
    });
    expect(response.body.meta.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
    expect(JSON.stringify(response.body)).not.toContain('private');
  });

  it('preserves Nest default POST 201 and explicit @HttpCode 202 plus headers', async () => {
    const created = await request(app.getHttpServer())
      .post('/api/v1/response-test/created')
      .expect(201);
    expect(created.body).toMatchObject({
      success: true,
      statusCode: 201,
      data: { id: 2 },
    });

    const accepted = await request(app.getHttpServer())
      .post('/api/v1/response-test/accepted')
      .expect(202);
    expect(accepted.headers['x-response-owner']).toBe('interceptor-preserved');
    expect(accepted.body).toMatchObject({
      success: true,
      statusCode: 202,
      data: false,
    });
  });

  it('uses controller defaults and method-level localized message overrides', async () => {
    const controllerResponse = await request(app.getHttpServer())
      .get('/api/v1/controller-message-test/default')
      .expect(200);
    expect(controllerResponse.body.message).toEqual(controllerMessage);

    const methodResponse = await request(app.getHttpServer())
      .get('/api/v1/controller-message-test/override')
      .expect(200);
    expect(methodResponse.body.message).toEqual(methodMessage);

    const explicitlyLocalized = await request(app.getHttpServer())
      .get('/api/v1/response-test/custom-message')
      .expect(200);
    expect(explicitlyLocalized.body.message).toEqual(methodMessage);
    expect(explicitlyLocalized.body.data).toBe('localized');
  });

  it('normalizes undefined data to null and preserves null, zero, false, and arrays', async () => {
    const undefinedResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/undefined')
      .expect(200);
    expect(undefinedResponse.body.data).toBeNull();

    const nullResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/null')
      .expect(200);
    expect(nullResponse.body.data).toBeNull();

    const zeroResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/zero')
      .expect(200);
    expect(zeroResponse.body.data).toBe(0);

    const falseResponse = await request(app.getHttpServer())
      .post('/api/v1/response-test/accepted')
      .expect(202);
    expect(falseResponse.body.data).toBe(false);

    const emptyArrayResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/empty-array')
      .expect(200);
    expect(emptyArrayResponse.body.data).toEqual([]);
  });

  it('treats response-like business objects as ordinary data', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/response-test/business-shaped')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual({
      success: false,
      data: 'ordinary domain data',
      message: 'ordinary domain message',
      meta: { note: 'domain metadata' },
    });
  });

  it.each([
    ['no-content', HttpStatus.NO_CONTENT],
    ['reset-content', HttpStatus.RESET_CONTENT],
    ['not-modified', HttpStatus.NOT_MODIFIED],
  ])('keeps %s responses bodyless', async (route, statusCode) => {
    const response = await request(app.getHttpServer())
      .get(`/api/v1/response-test/${route}`)
      .expect(statusCode);
    expect(response.text ?? '').toBe('');
    expect(['', {}]).toContainEqual(response.body);
  });

  it('keeps HEAD requests bodyless', async () => {
    const response = await request(app.getHttpServer())
      .head('/api/v1/response-test/head')
      .expect(200);
    expect(response.text ?? '').toBe('');
    expect(response.body).toEqual({});
  });

  it('preserves redirect status and destination', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/response-test/redirect')
      .expect(302);
    expect(response.headers.location).toBe('/redirect-target');
    expect(response.body).toEqual({});
  });

  it('preserves StreamableFile and binary contents and headers', async () => {
    const fileResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/file')
      .expect(200);
    expect(fileResponse.headers['content-type']).toContain('text/plain');
    expect(fileResponse.headers['content-disposition']).toContain(
      'filename="report.txt"',
    );
    expect(fileResponse.text).toBe('file contents');

    const binaryResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/binary')
      .expect(200);
    expect(Buffer.isBuffer(binaryResponse.body)).toBe(true);
    if (!Buffer.isBuffer(binaryResponse.body)) {
      throw new Error('Expected an unchanged binary response buffer.');
    }
    expect(binaryResponse.body.equals(Buffer.from('raw binary bytes'))).toBe(
      true,
    );
  });

  it('respects SkipTransform for raw values and streams', async () => {
    const rawResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/skip')
      .expect(200);
    expect(rawResponse.body).toEqual({ unwrapped: true });

    const streamResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/stream')
      .expect(200);
    expect(streamResponse.text).toBe('stream contents');
  });

  it('does not double-send manually managed responses and supports passthrough', async () => {
    const manualResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/manual-response')
      .expect(202);
    expect(manualResponse.headers['x-manual-response']).toBe('preserved');
    expect(manualResponse.body).toEqual({ manual: true });

    const passthroughResponse = await request(app.getHttpServer())
      .get('/api/v1/response-test/passthrough-response')
      .expect(200);
    expect(passthroughResponse.headers['x-passthrough-response']).toBe(
      'preserved',
    );
    expect(passthroughResponse.body).toMatchObject({
      success: true,
      data: { passthrough: true },
    });
  });

  it('does not transform SSE events', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/response-test/events')
      .expect(200);
    expect(response.headers['content-type']).toContain('text/event-stream');
    expect(response.text).toContain('data: event payload');
    expect(response.text).not.toContain('"success":true');
  });

  it.each(['en', 'ar'])(
    'always returns both translations with Accept-Language: %s',
    async (language) => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/response-test/object')
        .set('Accept-Language', language)
        .expect(200);
      expect(response.body.message).toEqual(SUCCESS_MESSAGES.DEFAULT);
    },
  );
});
