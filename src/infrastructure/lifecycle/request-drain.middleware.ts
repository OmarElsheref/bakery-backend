import type { NestExpressApplication } from '@nestjs/platform-express';
import type { Request, Response, NextFunction } from 'express';
import { ERROR_CODES } from '../../common/constants/error-codes.constant.js';
import { ERROR_MESSAGES } from '../../common/constants/error-messages.constant.js';
import { createApiErrorResponse } from '../../common/utils/api-error-response.util.js';
import { RequestDrainService } from './request-drain.service.js';

export function installRequestDrainMiddleware(
  app: NestExpressApplication,
  drain: RequestDrainService,
  apiPrefix: string,
): void {
  const livePath = `/${apiPrefix}/health/live`.toLowerCase();
  const readyPath = `/${apiPrefix}/health/ready`.toLowerCase();
  app.use(
    (request: Request, response: Response, next: NextFunction): void => {
      if (drain.isDraining) {
        response.setHeader('Connection', 'close');
        const normalizedPath = request.path.replace(/\/+$/u, '').toLowerCase();
        if (normalizedPath === livePath) {
          response
            .setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
            .status(200)
            .json({ status: 'ok' });
          return;
        }
        if (normalizedPath === readyPath) {
          response
            .setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
            .status(503)
            .json({ status: 'error' });
          return;
        }
        response.status(503).json(
          createApiErrorResponse({
            statusCode: 503,
            errorCode: ERROR_CODES.SERVICE_UNAVAILABLE,
            message: ERROR_MESSAGES.SERVICE_UNAVAILABLE,
            request,
          }),
        );
        return;
      }
      drain.track(response);
      next();
    },
  );
}
