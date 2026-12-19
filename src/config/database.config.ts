import { registerAs } from '@nestjs/config';
import type { DatabaseConfiguration } from './configuration.interface.js';
import { validateEnvironment, type ValidatedEnvironment } from './env.validation.js';

export const databaseConfig = registerAs(
  'database',
  (): DatabaseConfiguration =>
    createDatabaseConfiguration(validateEnvironment(process.env)),
);

export function createDatabaseConfiguration(
  environment: ValidatedEnvironment,
): DatabaseConfiguration {
  return {
    environment: environment.NODE_ENV,
    connectionString: environment.DATABASE_URL,
    testConnectionString: environment.TEST_DATABASE_URL,
    applicationName: environment.DB_APPLICATION_NAME,
    pool: {
      max: environment.DB_POOL_MAX,
      min: environment.DB_POOL_MIN,
      connectionTimeoutMillis: environment.DB_CONNECTION_TIMEOUT_MS,
      idleTimeoutMillis: environment.DB_IDLE_TIMEOUT_MS,
      statementTimeoutMillis: environment.DB_STATEMENT_TIMEOUT_MS,
    },
    ssl: {
      mode: environment.DB_SSL_MODE,
      caPath: environment.DB_SSL_CA_PATH,
    },
  };
}
