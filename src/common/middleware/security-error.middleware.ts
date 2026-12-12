import type {
  ErrorRequestHandler,
  Request,
  Response,
} from 'express';
import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import { ApplicationLoggerService } from '../../infrastructure/logging/application-logger.service.js';
import { createApiErrorResponse } from '../utils/api-error-response.util.js';
import { getSafeExceptionType } from '../utils/log-redaction.util.js';

interface NormalizedSecurityError {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly event: string;
  readonly level: 'warn' | 'error';
  readonly message: string;
}

export function normalizeSecurityMiddlewareError(
  error: unknown,
): NormalizedSecurityError {
  const type = getOwnString(error, 'type');
  if (type === 'entity.too.large' || type === 'parameters.too.many') {
    return {
      statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
      errorCode: ERROR_CODES.PAYLOAD_TOO_LARGE,
      event: 'security.payload.rejected',
      level: 'warn',
      message: 'Request payload rejected',
    };
  }

  if (type === 'encoding.unsupported' || type === 'charset.unsupported') {
    return {
      statusCode: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      errorCode: ERROR_CODES.UNSUPPORTED_MEDIA_TYPE,
      event: 'security.request.invalid',
      level: 'warn',
      message: 'Request encoding rejected',
    };
  }

  if (
    type === 'entity.parse.failed' ||
    type === 'request.aborted' ||
    type === 'request.size.invalid' ||
    type === 'entity.verify.failed'
  ) {
    return {
      statusCode: HttpStatus.BAD_REQUEST,
      errorCode: ERROR_CODES.BAD_REQUEST,
      event: 'security.request.invalid',
      level: 'warn',
      message: 'Malformed request rejected',
    };
  }

  return {
    statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
    errorCode: ERROR_CODES.INTERNAL_SERVER_ERROR,
    event: 'http.exception.unexpected',
    level: 'error',
    message: 'Unhandled HTTP middleware exception',
  };
}

export function createSecurityErrorMiddleware(
  logger: ApplicationLoggerService,
): ErrorRequestHandler {
  return (
    error: unknown,
    request: Request,
    response: Response,
    _next,
  ): void => {
    if (response.headersSent) {
      response.end();
      return;
    }

    const normalized = normalizeSecurityMiddlewareError(error);
    const metadata =
      normalized.statusCode === HttpStatus.INTERNAL_SERVER_ERROR
        ? {
            event: normalized.event,
            exceptionType: getSafeExceptionType(error),
          }
        : { event: normalized.event };

    if (normalized.level === 'error') {
      logger.error(metadata, normalized.message, 'SecurityMiddleware');
    } else {
      logger.warn(metadata, normalized.message, 'SecurityMiddleware');
    }

    response.status(normalized.statusCode).json(
      createApiErrorResponse({
        statusCode: normalized.statusCode,
        errorCode: normalized.errorCode,
        message: ERROR_MESSAGES[
          normalized.errorCode as keyof typeof ERROR_MESSAGES
        ],
        request,
      }),
    );
  };
}

function getOwnString(value: unknown, key: string): string | undefined {
  if (typeof value !== 'object' || value === null) {
    return undefined;
  }
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor !== undefined && 'value' in descriptor &&
    typeof descriptor.value === 'string'
    ? descriptor.value
    : undefined;
}
