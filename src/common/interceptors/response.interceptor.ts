import {
  Injectable,
  StreamableFile,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import {
  REDIRECT_METADATA,
  RENDER_METADATA,
  RESPONSE_PASSTHROUGH_METADATA,
  ROUTE_ARGS_METADATA,
  SSE_METADATA,
} from '@nestjs/common/constants';
import { RouteParamtypes } from '@nestjs/common/enums/route-paramtypes.enum.js';
import { HttpAdapterHost, Reflector } from '@nestjs/core';
import { Readable } from 'node:stream';
import { map, type Observable } from 'rxjs';
import { SUCCESS_MESSAGES } from '../constants/success-messages.constant.js';
import { RESPONSE_MESSAGE_METADATA } from '../decorators/response-message.decorator.js';
import { SKIP_TRANSFORM_METADATA } from '../decorators/skip-transform.decorator.js';
import type { ApiSuccessResponse } from '../interfaces/api-response.interface.js';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import { createResponseMeta } from '../utils/response-meta.util.js';
import { isPaginatedResult } from '../utils/pagination.util.js';
import { markRequestAsStreaming } from '../utils/request-path.util.js';
import {
  cloneLocalizedMessage,
  isLocalizedMessage,
} from '../utils/localized-message.util.js';

@Injectable()
export class GlobalResponseInterceptor implements NestInterceptor<
  unknown,
  unknown
> {
  constructor(
    private readonly reflector: Reflector,
    private readonly adapterHost: HttpAdapterHost,
  ) { }

  intercept(
    context: ExecutionContext,
    next: CallHandler<unknown>,
  ): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const http = context.switchToHttp();
    const request: unknown = http.getRequest();
    const response: unknown = http.getResponse();
    const adapter = this.adapterHost.httpAdapter;
    const statusCode = getResponseStatus(response);

    if (this.shouldSkipHandler(context, request, response, statusCode)) {
      return next.handle();
    }

    const message = this.resolveMessage(context);

    return next.handle().pipe(
      map((payload: unknown) => {
        if (
          adapter.isHeadersSent(response) ||
          this.shouldSkipPayload(payload, request)
        ) {
          return payload;
        }

        return this.createSuccessResponse(
          payload,
          message,
          getResponseStatus(response),
          request,
        );
      }),
    );
  }

  private shouldSkipHandler(
    context: ExecutionContext,
    request: unknown,
    response: unknown,
    statusCode: number,
  ): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();
    const explicitSkip = this.reflector.getAllAndOverride<unknown>(
      SKIP_TRANSFORM_METADATA,
      [handler, controller],
    );

    if (explicitSkip === true) {
      return true;
    }

    if (
      statusCode < 200 ||
      statusCode >= 300 ||
      statusCode === 204 ||
      statusCode === 205 ||
      statusCode === 304 ||
      this.adapterHost.httpAdapter.isHeadersSent(response) ||
      this.getRequestMethod(request) === 'HEAD'
    ) {
      return true;
    }

    const isSse = Reflect.getMetadata(SSE_METADATA, handler) === true;
    if (isSse) {
      markRequestAsStreaming(request);
    }

    if (
      isSse ||
      Reflect.getMetadata(REDIRECT_METADATA, handler) !== undefined ||
      Reflect.getMetadata(RENDER_METADATA, handler) !== undefined
    ) {
      return true;
    }

    return this.hasManuallyManagedResponse(context);
  }

  private hasManuallyManagedResponse(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();
    const methodName = handler.name;
    if (methodName.length === 0) {
      return false;
    }

    const routeArguments: unknown = Reflect.getMetadata(
      ROUTE_ARGS_METADATA,
      controller,
      methodName,
    );
    if (!isRecord(routeArguments)) {
      return false;
    }

    const hasDirectResponseParameter = Object.keys(routeArguments).some(
      (key) => {
        const [parameterType] = key.split(':', 1);
        const type = Number(parameterType);
        return (
          type === RouteParamtypes.RESPONSE || type === RouteParamtypes.NEXT
        );
      },
    );
    if (!hasDirectResponseParameter) {
      return false;
    }

    return (
      Reflect.getMetadata(
        RESPONSE_PASSTHROUGH_METADATA,
        controller,
        methodName,
      ) !== true
    );
  }

  private getRequestMethod(request: unknown): string {
    const adapter = this.adapterHost.httpAdapter;
    if (typeof adapter.getRequestMethod === 'function') {
      return adapter.getRequestMethod(request).toUpperCase();
    }

    if (isRecord(request) && typeof request.method === 'string') {
      return request.method.toUpperCase();
    }

    return '';
  }

  private shouldSkipPayload(payload: unknown, request: unknown): boolean {
    if (payload instanceof StreamableFile || payload instanceof Readable) {
      markRequestAsStreaming(request);
    }

    return (
      payload instanceof StreamableFile ||
      payload instanceof Readable ||
      Buffer.isBuffer(payload) ||
      payload instanceof ArrayBuffer ||
      ArrayBuffer.isView(payload)
    );
  }

  private resolveMessage(context: ExecutionContext): LocalizedMessage {
    const configured: unknown = this.reflector.getAllAndOverride<unknown>(
      RESPONSE_MESSAGE_METADATA,
      [context.getHandler(), context.getClass()],
    );

    if (configured === undefined) {
      return cloneLocalizedMessage(SUCCESS_MESSAGES.DEFAULT);
    }

    if (!isLocalizedMessage(configured)) {
      throw new TypeError(
        'ResponseMessage metadata must contain non-empty en and ar strings.',
      );
    }

    return cloneLocalizedMessage(configured);
  }

  private createSuccessResponse(
    payload: unknown,
    message: LocalizedMessage,
    statusCode: number,
    request: unknown,
  ): ApiSuccessResponse<unknown> {
    if (isPaginatedResult(payload)) {
      return {
        success: true,
        statusCode,
        message: cloneLocalizedMessage(message),
        data: payload.items,
        meta: createResponseMeta(request, payload.pagination),
      };
    }

    return {
      success: true,
      statusCode,
      message: cloneLocalizedMessage(message),
      data: payload === undefined ? null : payload,
      meta: createResponseMeta(request),
    };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getResponseStatus(response: unknown): number {
  if (isRecord(response) && isValidStatus(response.statusCode)) {
    return response.statusCode;
  }

  if (isRecord(response) && isRecord(response.raw)) {
    return isValidStatus(response.raw.statusCode)
      ? response.raw.statusCode
      : 200;
  }

  return 200;
}

function isValidStatus(value: unknown): value is number {
  return (
    Number.isInteger(value) &&
    typeof value === 'number' &&
    value >= 100 &&
    value <= 599
  );
}
