import {
  Head,
  HttpCode,
  Redirect,
  Res,
  Sse,
  StreamableFile,
} from '@nestjs/common';
import type { Type } from '@nestjs/common';
import type { Response as ExpressResponse } from 'express';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { HttpAdapterHost, Reflector } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { Readable } from 'node:stream';
import { lastValueFrom, of, throwError } from 'rxjs';
import { SUCCESS_MESSAGES } from '../constants/success-messages.constant.js';
import { ResponseMessage } from '../decorators/response-message.decorator.js';
import { SkipTransform } from '../decorators/skip-transform.decorator.js';
import type { ApiSuccessResponse } from '../interfaces/api-response.interface.js';
import { createPaginatedResult } from '../utils/pagination.util.js';
import { isLocalizedMessage } from '../utils/localized-message.util.js';
import { GlobalResponseInterceptor } from './response.interceptor.js';

const controllerMessage = {
  en: 'Controller default',
  ar: 'رسالة افتراضية للمتحكم',
};
const methodMessage = {
  en: 'Method message',
  ar: 'رسالة خاصة بالطريقة',
};

@ResponseMessage(controllerMessage)
class MessageController {
  defaultMessage(): void {}

  @ResponseMessage(methodMessage)
  methodOverride(): void {}
}

@SkipTransform()
class SkipController {
  skipByController(): void {}

  @SkipTransform(false)
  overrideControllerSkip(): void {}
}

class SpecialResponseController {
  @Redirect('/target', 302)
  redirect(): void {}

  @Sse()
  events(): void {}

  @Head()
  head(): void {}

  @HttpCode(202)
  status202(): void {}

  direct(@Res() _response: ExpressResponse): void {}

  passthrough(@Res({ passthrough: true }) _response: ExpressResponse): void {}
}

interface InterceptorContextOptions {
  controller?: Type<object>;
  handler?: Function;
  statusCode?: number;
  method?: string;
  headersSent?: boolean;
  url?: string;
}

function createInterceptorContext(options: InterceptorContextOptions = {}) {
  const adapter = new ExpressAdapter();
  const adapterHost = new HttpAdapterHost();
  adapterHost.httpAdapter = adapter;
  const reflector = new Reflector();
  const interceptor = new GlobalResponseInterceptor(reflector, adapterHost);
  const request = {
    method: options.method ?? 'GET',
    url: options.url ?? '/api/v1/example?token=secret',
    requestId: '123e4567-e89b-42d3-a456-426614174000',
  };
  const response = {
    statusCode: options.statusCode ?? 200,
    headersSent: options.headersSent ?? false,
  };
  const controller = options.controller ?? MessageController;
  const handler = options.handler ?? MessageController.prototype.defaultMessage;
  const context = new ExecutionContextHost(
    [request, response],
    controller,
    handler,
  );
  context.setType('http');

  return { interceptor, context, request, response };
}

async function transform(
  payload: unknown,
  options: InterceptorContextOptions = {},
): Promise<unknown> {
  const { interceptor, context } = createInterceptorContext(options);
  return lastValueFrom(
    interceptor.intercept(context, { handle: () => of(payload) }),
  );
}

function expectSuccessResponse(value: unknown): ApiSuccessResponse<unknown> {
  expect(isSuccessResponse(value)).toBe(true);
  if (!isSuccessResponse(value)) {
    throw new Error('Expected a standardized API success response.');
  }
  return value;
}

function isSuccessResponse(
  value: unknown,
): value is ApiSuccessResponse<unknown> {
  return (
    isRecord(value) &&
    value.success === true &&
    typeof value.statusCode === 'number' &&
    isLocalizedMessage(value.message) &&
    Object.hasOwn(value, 'data') &&
    isRecord(value.meta) &&
    typeof value.meta.timestamp === 'string' &&
    typeof value.meta.path === 'string' &&
    typeof value.meta.requestId === 'string'
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

describe('GlobalResponseInterceptor', () => {
  it('wraps ordinary success values using the default bilingual message', async () => {
    const payload = { id: 3, title: 'Cake' };
    const result = expectSuccessResponse(
      await transform(payload, {
        controller: class PlainController {},
        handler: function defaultHandler() {},
      }),
    );

    expect(result).toMatchObject({
      success: true,
      statusCode: 200,
      message: SUCCESS_MESSAGES.DEFAULT,
      data: payload,
      meta: {
        path: '/api/v1/example',
        requestId: '123e4567-e89b-42d3-a456-426614174000',
      },
    });
    expect(result.data).toBe(payload);
    expect(result.meta.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T.*Z$/u);
  });

  it('uses a controller message and lets method metadata override it', async () => {
    const controllerResult = expectSuccessResponse(
      await transform('ok', {
        controller: MessageController,
        handler: MessageController.prototype.defaultMessage,
      }),
    );
    const methodResult = expectSuccessResponse(
      await transform('ok', {
        controller: MessageController,
        handler: MessageController.prototype.methodOverride,
      }),
    );

    expect(controllerResult.message).toEqual(controllerMessage);
    expect(methodResult.message).toEqual(methodMessage);
  });

  it('validates response message decorator input and clones the supplied object', () => {
    const original = { en: 'Stable message', ar: 'رسالة ثابتة' };
    const decorator = ResponseMessage(original);
    class TargetController {
      handler(): void {}
    }
    const descriptor = Object.getOwnPropertyDescriptor(
      TargetController.prototype,
      'handler',
    );
    if (descriptor === undefined) {
      throw new Error('Expected a method descriptor.');
    }
    decorator(TargetController.prototype, 'handler', descriptor);
    original.ar = 'تغير النص الأصلي';

    const responseMetadata = Reflect.getMetadata(
      'bakery:common:response-message',
      TargetController.prototype.handler,
    );
    expect(responseMetadata).toEqual({
      en: 'Stable message',
      ar: 'رسالة ثابتة',
    });
    expect(() =>
      Reflect.construct(ResponseMessage, [{ en: 'English', ar: ' ' }]),
    ).toThrow(TypeError);
  });

  it.each([
    [{ label: 'object' }],
    [[1, 2]],
    [[]],
    ['text'],
    [0],
    [false],
    [''],
    [null],
  ])('preserves the original data value %j', async (payload) => {
    const result = expectSuccessResponse(await transform(payload));
    expect(result.data).toEqual(payload);
    expect(result.statusCode).toBe(200);
  });

  it('normalizes undefined to null without losing zero, false, or empty strings', async () => {
    const undefinedResult = expectSuccessResponse(await transform(undefined));
    const zeroResult = expectSuccessResponse(await transform(0));
    const falseResult = expectSuccessResponse(await transform(false));
    const emptyStringResult = expectSuccessResponse(await transform(''));

    expect(undefinedResult.data).toBeNull();
    expect(zeroResult.data).toBe(0);
    expect(falseResult.data).toBe(false);
    expect(emptyStringResult.data).toBe('');
  });

  it.each([200, 201, 202])(
    'preserves the actual HTTP %s status',
    async (statusCode) => {
      const result = expectSuccessResponse(
        await transform({ id: 1 }, { statusCode }),
      );
      expect(result.statusCode).toBe(statusCode);
    },
  );

  it('does not wrap responses with non-success statuses', async () => {
    const payload = { reason: 'already handled status' };
    expect(await transform(payload, { statusCode: 400 })).toBe(payload);
  });

  it('keeps query parameters out of the response path', async () => {
    const result = expectSuccessResponse(
      await transform('ok', { url: '/products?access_token=secret' }),
    );
    expect(result.meta.path).toBe('/products');
    expect(JSON.stringify(result)).not.toContain('secret');
  });

  it('does not mutate payload objects or infer envelopes from business properties', async () => {
    const payload = {
      success: false,
      data: 'business data',
      message: 'business message',
      meta: { note: 'business metadata' },
    };
    const snapshot = JSON.stringify(payload);
    const result = expectSuccessResponse(await transform(payload));

    expect(result.data).toBe(payload);
    expect(JSON.stringify(payload)).toBe(snapshot);
    expect(result).toMatchObject({ success: true, data: payload });
  });

  it('extracts explicit paginated results without moving pagination into data', async () => {
    const items = [{ id: 1 }, { id: 2 }];
    const result = expectSuccessResponse(
      await transform(
        createPaginatedResult(items, { page: 1, limit: 10, totalItems: 2 }),
      ),
    );

    expect(result.data).toBe(items);
    expect(result.meta.pagination).toMatchObject({
      page: 1,
      limit: 10,
      totalItems: 2,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
      nextPage: null,
      previousPage: null,
    });
    expect(JSON.stringify(result)).not.toContain('#marker');
  });

  it('respects SkipTransform metadata and explicit controller override', async () => {
    const payload = { raw: true };
    const skipped = await transform(payload, {
      controller: SkipController,
      handler: SkipController.prototype.skipByController,
    });
    const overridden = expectSuccessResponse(
      await transform(payload, {
        controller: SkipController,
        handler: SkipController.prototype.overrideControllerSkip,
      }),
    );

    expect(skipped).toBe(payload);
    expect(overridden.data).toBe(payload);
  });

  it.each([
    [204, MessageController, MessageController.prototype.defaultMessage],
    [205, MessageController, MessageController.prototype.defaultMessage],
    [304, MessageController, MessageController.prototype.defaultMessage],
    [101, MessageController, MessageController.prototype.defaultMessage],
    [
      302,
      SpecialResponseController,
      SpecialResponseController.prototype.redirect,
    ],
  ])(
    'skips automatic bodyless, informational, and redirect status %s',
    async (statusCode, controller, handler) => {
      const payload = { original: true };
      expect(
        await transform(payload, { statusCode, controller, handler }),
      ).toBe(payload);
    },
  );

  it('skips HEAD, SSE, redirect, and directly managed @Res routes', async () => {
    const payload = { original: true };
    const cases = [
      {
        method: 'HEAD',
        controller: SpecialResponseController,
        handler: SpecialResponseController.prototype.head,
      },
      {
        controller: SpecialResponseController,
        handler: SpecialResponseController.prototype.events,
      },
      {
        controller: SpecialResponseController,
        handler: SpecialResponseController.prototype.redirect,
      },
      {
        controller: SpecialResponseController,
        handler: SpecialResponseController.prototype.direct,
      },
    ];

    for (const options of cases) {
      expect(await transform(payload, options)).toBe(payload);
    }
  });

  it('supports @Res({ passthrough: true }) while preserving the response envelope', async () => {
    const result = expectSuccessResponse(
      await transform('body', {
        controller: SpecialResponseController,
        handler: SpecialResponseController.prototype.passthrough,
      }),
    );
    expect(result.data).toBe('body');
  });

  it('does not wrap files, readable streams, buffers, or typed arrays', async () => {
    const file = new StreamableFile(Buffer.from('file'));
    const stream = Readable.from(['stream']);
    const binary = Buffer.from('bytes');
    const typedArray = new Uint8Array([1, 2, 3]);

    expect(await transform(file)).toBe(file);
    expect(await transform(stream)).toBe(stream);
    expect(await transform(binary)).toBe(binary);
    expect(await transform(typedArray)).toBe(typedArray);
  });

  it('preserves observable errors for the global exception filter', async () => {
    const error = new Error('controller failure');
    const { interceptor, context } = createInterceptorContext();
    const result = interceptor.intercept(context, {
      handle: () => throwError(() => error),
    });

    await expect(lastValueFrom(result)).rejects.toBe(error);
  });

  it('does not wrap an already-sent response', async () => {
    const payload = { manuallySent: true };
    expect(await transform(payload, { headersSent: true })).toBe(payload);
  });
});
