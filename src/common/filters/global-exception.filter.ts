import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Optional,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import {
  ERROR_CODES,
  type CommonErrorCode,
} from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import type { ApiErrorResponse } from '../interfaces/error-response.interface.js';
import type { LocalizedMessage } from '../interfaces/localized-message.interface.js';
import { BusinessException } from '../exceptions/business.exception.js';
import { ValidationException } from '../exceptions/validation.exception.js';
import { createResponseMeta } from '../utils/response-meta.util.js';
import { ApplicationLoggerService } from '../../infrastructure/logging/application-logger.service.js';
import { getSafeExceptionType } from '../utils/log-redaction.util.js';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly adapterHost: HttpAdapterHost,
    @Optional()
    private readonly applicationLogger?: ApplicationLoggerService,
  ) { }

  catch(exception: unknown, host: ArgumentsHost): void {
    if (host.getType() !== 'http') {
      throw exception;
    }

    const http = host.switchToHttp();
    const request: unknown = http.getRequest();
    const response: unknown = http.getResponse();
    const adapter = this.adapterHost.httpAdapter;

    if (adapter.isHeadersSent(response)) {
      adapter.end(response);
      return;
    }

    const result = this.toErrorResponse(exception, request);
    if (result.logUnexpectedError) {
      this.applicationLogger?.error(
        {
          event: 'http.exception.unexpected',
          exceptionType: getSafeExceptionType(exception),
        },
        'Unhandled HTTP exception',
        GlobalExceptionFilter.name,
      );
    }

    adapter.reply(response, result.response, result.response.statusCode);
  }

  private toErrorResponse(
    exception: unknown,
    request: unknown,
  ): { response: ApiErrorResponse; logUnexpectedError: boolean } {
    if (exception instanceof ValidationException) {
      return {
        response: this.createResponse(
          HttpStatus.BAD_REQUEST,
          exception.errorCode,
          exception.localizedMessage,
          exception.errors,
          request,
        ),
        logUnexpectedError: false,
      };
    }

    if (exception instanceof BusinessException) {
      return {
        response: this.createResponse(
          exception.getStatus(),
          exception.errorCode,
          exception.localizedMessage,
          exception.errors,
          request,
        ),
        logUnexpectedError: false,
      };
    }

    if (exception instanceof HttpException) {
      const rawStatus = exception.getStatus();
      const statusCode = isHttpErrorStatus(rawStatus)
        ? rawStatus
        : HttpStatus.INTERNAL_SERVER_ERROR;
      const errorCode = mapHttpStatusToErrorCode(statusCode);

      return {
        response: this.createResponse(
          statusCode,
          errorCode,
          ERROR_MESSAGES[errorCode],
          [],
          request,
        ),
        logUnexpectedError: false,
      };
    }

    return {
      response: this.createResponse(
        HttpStatus.INTERNAL_SERVER_ERROR,
        ERROR_CODES.INTERNAL_SERVER_ERROR,
        ERROR_MESSAGES[ERROR_CODES.INTERNAL_SERVER_ERROR],
        [],
        request,
      ),
      logUnexpectedError: true,
    };
  }

  private createResponse(
    statusCode: number,
    errorCode: string,
    message: LocalizedMessage,
    errors: ApiErrorResponse['errors'],
    request: unknown,
  ): ApiErrorResponse {
    return {
      success: false,
      statusCode,
      errorCode,
      message: { en: message.en, ar: message.ar },
      errors: errors.map((error) => ({
        field: error.field,
        code: error.code,
        message: { en: error.message.en, ar: error.message.ar },
      })),
      meta: createResponseMeta(request),
    };
  }
}

function mapHttpStatusToErrorCode(statusCode: number): CommonErrorCode {
  switch (statusCode) {
    case HttpStatus.BAD_REQUEST:
      return ERROR_CODES.BAD_REQUEST;
    case HttpStatus.UNAUTHORIZED:
      return ERROR_CODES.UNAUTHORIZED;
    case HttpStatus.FORBIDDEN:
      return ERROR_CODES.FORBIDDEN;
    case HttpStatus.NOT_FOUND:
      return ERROR_CODES.NOT_FOUND;
    case HttpStatus.METHOD_NOT_ALLOWED:
      return ERROR_CODES.METHOD_NOT_ALLOWED;
    case HttpStatus.CONFLICT:
      return ERROR_CODES.CONFLICT;
    case HttpStatus.PAYLOAD_TOO_LARGE:
      return ERROR_CODES.PAYLOAD_TOO_LARGE;
    case HttpStatus.UNSUPPORTED_MEDIA_TYPE:
      return ERROR_CODES.UNSUPPORTED_MEDIA_TYPE;
    case HttpStatus.UNPROCESSABLE_ENTITY:
      return ERROR_CODES.UNPROCESSABLE_ENTITY;
    case HttpStatus.TOO_MANY_REQUESTS:
      return ERROR_CODES.TOO_MANY_REQUESTS;
    case HttpStatus.INTERNAL_SERVER_ERROR:
      return ERROR_CODES.INTERNAL_SERVER_ERROR;
    case HttpStatus.NOT_IMPLEMENTED:
      return ERROR_CODES.NOT_IMPLEMENTED;
    case HttpStatus.BAD_GATEWAY:
      return ERROR_CODES.BAD_GATEWAY;
    case HttpStatus.SERVICE_UNAVAILABLE:
      return ERROR_CODES.SERVICE_UNAVAILABLE;
    case HttpStatus.GATEWAY_TIMEOUT:
      return ERROR_CODES.GATEWAY_TIMEOUT;
    default:
      return ERROR_CODES.HTTP_ERROR;
  }
}

function isHttpErrorStatus(statusCode: number): boolean {
  return Number.isInteger(statusCode) && statusCode >= 400 && statusCode <= 599;
}
