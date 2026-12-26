import { Global, Module, type DynamicModule } from '@nestjs/common';
import { ConfigModule, type ConfigType } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import type { DestinationStream } from 'pino';
import type { Options as PinoHttpOptions } from 'pino-http';
import type { Request, Response } from 'express';
import { appConfig } from '../../config/app.config.js';
import type { AppConfiguration } from '../../config/configuration.interface.js';
import { loggingConfig } from '../../config/logging.config.js';
import type { LoggingConfiguration } from '../../config/configuration.interface.js';
import { RequestContextModule } from '../../common/request-context.module.js';
import { REQUEST_COMPLETION_LOGGER } from '../../common/tokens/request-context.tokens.js';
import { getSafeExceptionType } from '../../common/utils/log-redaction.util.js';
import { getLogRequestPath } from '../../common/utils/request-path.util.js';
import { getRequestIdFromRequest } from '../../common/utils/request-id.util.js';
import { ApplicationLoggerService } from './application-logger.service.js';

const sensitivePinoPaths = [
  'password',
  'passwordConfirmation',
  'currentPassword',
  'newPassword',
  'confirmPassword',
  'accessToken',
  'refreshToken',
  'token',
  'authorization',
  'cookie',
  'set-cookie',
  'apiKey',
  'secret',
  'clientSecret',
  'privateKey',
  'otp',
  'pin',
  'cardNumber',
  'cvv',
  'cvc',
  'securityCode',
  'databaseUrl',
  'DATABASE_URL',
  'migrationDatabaseUrl',
  'MIGRATION_DATABASE_URL',
  'TEST_DATABASE_URL',
  'shadowDatabaseUrl',
  'SHADOW_DATABASE_URL',
  'connectionString',
  'migrationConnectionString',
  'testConnectionString',
  'shadowConnectionString',
  'caPath',
  'DB_SSL_CA_PATH',
] as const;

export function createPinoRedactionPaths(): string[] {
  const paths = new Set<string>();
  const sensitiveObjectRoots = [
    'body',
    'data',
    'metadata',
    'details',
    'database',
    'config',
  ] as const;

  for (const field of sensitivePinoPaths) {
    paths.add(field);
    for (const root of sensitiveObjectRoots) {
      paths.add(root + '.' + field);
      for (let depth = 1; depth <= 8; depth += 1) {
        paths.add(root + '.' + '*.'.repeat(depth) + field);
      }
    }
    paths.add('req.headers.' + field);
    paths.add('request.headers.' + field);
    paths.add('req.body.' + field);
    paths.add('request.body.' + field);
    for (let depth = 1; depth <= 8; depth += 1) {
      paths.add('req.body.' + '*.'.repeat(depth) + field);
      paths.add('request.body.' + '*.'.repeat(depth) + field);
    }
  }

  return [...paths];
}

export function createPinoHttpOptions(
  app: AppConfiguration,
  logging: LoggingConfiguration,
): PinoHttpOptions<Request, Response> {
  const options: PinoHttpOptions<Request, Response> = {
    level: logging.level,
    messageKey: 'message',
    timestamp: () => ',"timestamp":"' + new Date().toISOString() + '"',
    base: {
      service: app.appName,
      environment: app.environment,
    },
    formatters: {
      level: (label) => ({ level: label }),
    },
    redact: {
      paths: createPinoRedactionPaths(),
      censor: '[REDACTED]',
    },
    autoLogging: false,
    quietReqLogger: true,
    quietResLogger: true,
    customAttributeKeys: {
      req: 'request',
      res: 'response',
      err: 'error',
      responseTime: 'durationMs',
      reqId: 'requestId',
    },
    genReqId: (request) => {
      const requestId = getRequestIdFromRequest(request);
      if (requestId === undefined) {
        throw new Error(
          'RequestContextMiddleware must assign the request ID before Pino HTTP middleware.',
        );
      }
      return requestId;
    },
    serializers: {
      req: (request) => ({
        method: request.method,
        path: getLogRequestPath(request),
      }),
      res: (response) => ({
        statusCode: response.statusCode,
      }),
      err: (error) => ({
        type: getSafeExceptionType(error),
      }),
    },
    wrapSerializers: false,
    ...(logging.pretty
      ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            singleLine: true,
          },
        },
      }
      : {}),
  };

  return options;
}

function createLoggerParams(
  app: AppConfiguration,
  logging: LoggingConfiguration,
  destination?: DestinationStream,
): {
  pinoHttp:
  | PinoHttpOptions<Request, Response>
  | [PinoHttpOptions<Request, Response>, DestinationStream];
} {
  const options = createPinoHttpOptions(app, logging);
  return {
    pinoHttp: destination === undefined ? options : [options, destination],
  };
}

@Global()
@Module({})
export class LoggingInfrastructureModule {
  static register(destination?: DestinationStream): DynamicModule {
    return {
      module: LoggingInfrastructureModule,
      imports: [
        RequestContextModule,
        LoggerModule.forRootAsync({
          imports: [ConfigModule],
          inject: [appConfig.KEY, loggingConfig.KEY],
          useFactory: (
            app: ConfigType<typeof appConfig>,
            logging: ConfigType<typeof loggingConfig>,
          ) => createLoggerParams(app, logging, destination),
        }),
      ],
      providers: [
        ApplicationLoggerService,
        {
          provide: REQUEST_COMPLETION_LOGGER,
          useExisting: ApplicationLoggerService,
        },
      ],
      exports: [
        ApplicationLoggerService,
        REQUEST_COMPLETION_LOGGER,
        LoggerModule,
      ],
    };
  }
}
