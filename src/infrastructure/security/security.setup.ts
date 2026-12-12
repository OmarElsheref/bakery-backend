import type { NestExpressApplication } from '@nestjs/platform-express';
import express, { type Express } from 'express';
import helmet, { type HelmetOptions } from 'helmet';
import { Environment } from '../../common/enums/environment.enum.js';
import { createCorsOriginMiddleware } from '../../common/middleware/cors-origin.middleware.js';
import { createSecurityErrorMiddleware } from '../../common/middleware/security-error.middleware.js';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import type { SecurityConfiguration } from '../../config/configuration.interface.js';
import { findAllowedCorsOrigin } from '../../common/utils/cors-origin.util.js';

const ALLOWED_CORS_METHODS = [
  'GET',
  'HEAD',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'OPTIONS',
] as const;

const ALLOWED_CORS_HEADERS = [
  'Content-Type',
  'Authorization',
  'Accept',
  'Accept-Language',
] as const;

const EXPOSED_CORS_HEADERS = ['X-Request-ID', 'Retry-After'] as const;

export function applySecurityApplicationSettings(
  app: NestExpressApplication,
  config: SecurityConfiguration,
): void {
  const expressApplication = app.getHttpAdapter().getInstance() as Express;
  expressApplication.set('trust proxy', config.trustedProxy);
  expressApplication.set('query parser', 'simple');
  expressApplication.disable('x-powered-by');
}

export function createHelmetOptions(
  environment: Environment,
): HelmetOptions {
  const production = environment === Environment.Production;
  return {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        baseUri: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: production ? [] : null,
      },
    },
    crossOriginResourcePolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'no-referrer' },
    xFrameOptions: { action: 'deny' },
    xPoweredBy: false,
    strictTransportSecurity: production
      ? {
          maxAge: 15_552_000,
          includeSubDomains: false,
          preload: false,
        }
      : false,
  };
}

export function installSecurityMiddlewares(
  app: NestExpressApplication,
  config: SecurityConfiguration,
  logger: ApplicationLoggerService,
): void {
  installSecurityResponseMiddlewares(app, config, logger);
  installSecurityBodyMiddlewares(app, config, logger);
}

export function installSecurityResponseMiddlewares(
  app: NestExpressApplication,
  config: SecurityConfiguration,
  logger: ApplicationLoggerService,
): void {
  if (config.helmetEnabled) {
    app.use(helmet(createHelmetOptions(config.environment)));
  }

  app.use(createCorsOriginMiddleware(config.cors, logger));

  if (config.cors.enabled) {
    app.enableCors({
      origin: (requestOrigin, callback) => {
        if (requestOrigin === undefined) {
          callback(null, false);
          return;
        }
        const allowedOrigin = findAllowedCorsOrigin(
          requestOrigin,
          config.cors.allowedOrigins,
        );
        callback(null, allowedOrigin ?? false);
      },
      methods: [...ALLOWED_CORS_METHODS],
      allowedHeaders: [...ALLOWED_CORS_HEADERS],
      exposedHeaders: [...EXPOSED_CORS_HEADERS],
      credentials: config.cors.credentials,
      maxAge: config.cors.maxAgeSeconds,
      optionsSuccessStatus: 204,
    });
  }
}

export function installSecurityBodyMiddlewares(
  app: NestExpressApplication,
  config: SecurityConfiguration,
  logger: ApplicationLoggerService,
): void {
  app.use(
    express.json({
      limit: config.requestBody.jsonLimitBytes,
      strict: true,
      inflate: false,
    }),
  );
  app.use(
    express.urlencoded({
      limit: config.requestBody.urlencodedLimitBytes,
      parameterLimit: config.requestBody.urlencodedParameterLimit,
      extended: false,
      inflate: false,
      charsetSentinel: false,
    }),
  );
  app.use(createSecurityErrorMiddleware(logger));
}
