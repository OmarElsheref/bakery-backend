import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { ERROR_CODES } from '../constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../constants/error-messages.constant.js';
import type { SecurityConfiguration } from '../../config/configuration.interface.js';
import { ApplicationLoggerService } from '../../infrastructure/logging/application-logger.service.js';
import { createApiErrorResponse } from '../utils/api-error-response.util.js';
import { findAllowedCorsOrigin } from '../utils/cors-origin.util.js';

export function createCorsOriginMiddleware(
  config: SecurityConfiguration['cors'],
  logger: ApplicationLoggerService,
): RequestHandler {
  return (request: Request, response: Response, next: NextFunction): void => {
    if (!config.enabled) {
      next();
      return;
    }

    const origin = request.headers.origin;
    if (origin === undefined) {
      next();
      return;
    }

    if (
      typeof origin === 'string' &&
      findAllowedCorsOrigin(origin, config.allowedOrigins) !== undefined
    ) {
      next();
      return;
    }

    logger.warn(
      { event: 'security.cors.rejected' },
      'Request origin rejected',
      'SecurityCors',
    );

    response.status(403).json(
      createApiErrorResponse({
        statusCode: 403,
        errorCode: ERROR_CODES.CORS_ORIGIN_NOT_ALLOWED,
        message: ERROR_MESSAGES.CORS_ORIGIN_NOT_ALLOWED,
        request,
      }),
    );
  };
}
