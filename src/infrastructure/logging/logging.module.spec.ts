import { Environment } from '../../common/enums/environment.enum.js';
import { validateEnvironment } from '../../config/env.validation.js';
import { createAppConfiguration } from '../../config/app.config.js';
import { createLoggingConfiguration } from '../../config/logging.config.js';
import { createPinoHttpOptions } from './logging.module.js';

describe('Pino HTTP configuration', () => {
  it('creates structured JSON logging with safe serializers and no automatic duplicates', () => {
    const environment = validateEnvironment({
      NODE_ENV: Environment.Production,
      APP_NAME: 'Bakery API',
      APP_HOST: 'localhost',
      APP_PORT: '3000',
      API_PREFIX: 'api',
      API_VERSION: '1',
      LOG_LEVEL: 'info',
      LOG_PRETTY: 'false',
      LOG_HTTP_REQUESTS: 'true',
      LOG_SLOW_REQUEST_THRESHOLD_MS: '1000',
      CORS_ENABLED: 'false',
      DATABASE_URL: 'postgresql://config-test@localhost/bakery',
    });
    const options = createPinoHttpOptions(
      createAppConfiguration(environment),
      createLoggingConfiguration(environment),
    );

    expect(options).toMatchObject({
      level: 'info',
      messageKey: 'message',
      autoLogging: false,
      quietReqLogger: true,
      quietResLogger: true,
      base: { service: 'Bakery API', environment: Environment.Production },
    });
    expect(options.transport).toBeUndefined();
    expect(
      options.serializers?.req?.({
        method: 'GET',
        originalUrl: '/api/v1/products?access_token=secret',
      } as never),
    ).toEqual({ method: 'GET', path: '/api/v1/products' });
    expect(options.serializers?.err?.(new Error('private message'))).toEqual({
      type: 'Error',
    });
    expect(options.redact).toMatchObject({
      censor: '[REDACTED]',
      paths: expect.arrayContaining([
        'password',
        'token',
        'request.headers.authorization',
        'details.*.refreshToken',
        'connectionString',
        'DATABASE_URL',
        'MIGRATION_DATABASE_URL',
        'TEST_DATABASE_URL',
        'SHADOW_DATABASE_URL',
        'databaseUrl',
        'migrationDatabaseUrl',
        'shadowDatabaseUrl',
        'database.connectionString',
        'database.migrationConnectionString',
        'database.testConnectionString',
        'database.shadowConnectionString',
        'database.caPath',
        'config.databaseUrl',
      ]),
    });
  });

  it('enables pretty transport only for explicitly configured development output', () => {
    const environment = validateEnvironment({
      NODE_ENV: Environment.Development,
      LOG_PRETTY: 'true',
    });
    const options = createPinoHttpOptions(
      createAppConfiguration(environment),
      createLoggingConfiguration(environment),
    );

    expect(options.transport).toMatchObject({
      target: 'pino-pretty',
      options: { colorize: true, singleLine: true },
    });
  });
});
