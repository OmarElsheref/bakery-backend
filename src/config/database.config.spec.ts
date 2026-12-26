import type { ConfigType } from '@nestjs/config';
import { Environment } from '../common/enums/environment.enum.js';
import { validateEnvironment } from './env.validation.js';
import { createDatabaseConfiguration, databaseConfig } from './database.config.js';

describe('typed database configuration namespace', () => {
  it('maps validated database settings without creating a connection', () => {
    const environment = validateEnvironment({
      NODE_ENV: Environment.Test,
      DATABASE_URL: 'postgresql://user:secret@localhost/bakery_dev',
      TEST_DATABASE_URL: 'postgresql://test:secret@localhost:5433/bakery_test',
      DB_POOL_MAX: '12',
      DB_POOL_MIN: '3',
      DB_CONNECTION_TIMEOUT_MS: '7000',
      DB_IDLE_TIMEOUT_MS: '40000',
      DB_STATEMENT_TIMEOUT_MS: '45000',
      DB_SSL_MODE: 'verify-full',
      DB_SSL_CA_PATH: 'certificates/root.crt',
      DB_APPLICATION_NAME: 'bakery-config-test',
      DB_CONNECT_MAX_ATTEMPTS: '4',
      DB_CONNECT_RETRY_INITIAL_DELAY_MS: '500',
      DB_CONNECT_RETRY_MAX_DELAY_MS: '4000',
      DB_CONNECT_STARTUP_TIMEOUT_MS: '30000',
    });
    const configuration: ConfigType<typeof databaseConfig> =
      createDatabaseConfiguration(environment);

    expect(configuration).toEqual({
      environment: Environment.Test,
      connectionString: 'postgresql://user:secret@localhost/bakery_dev',
      migrationConnectionString: undefined,
      testConnectionString:
        'postgresql://test:secret@localhost:5433/bakery_test',
      shadowConnectionString: undefined,
      applicationName: 'bakery-config-test',
      pool: {
        max: 12,
        min: 3,
        connectionTimeoutMillis: 7_000,
        idleTimeoutMillis: 40_000,
        statementTimeoutMillis: 45_000,
      },
      ssl: { mode: 'verify-full', caPath: 'certificates/root.crt' },
      lifecycle: {
        connectMaxAttempts: 4,
        connectRetryInitialDelayMs: 500,
        connectRetryMaxDelayMs: 4_000,
        connectStartupTimeoutMs: 30_000,
      },
    });
  });

  it('keeps missing local database URLs optional during the transitional phase', () => {
    const configuration = createDatabaseConfiguration(
      validateEnvironment({ NODE_ENV: Environment.Development }),
    );

    expect(configuration.connectionString).toBeUndefined();
    expect(configuration.migrationConnectionString).toBeUndefined();
    expect(configuration.testConnectionString).toBeUndefined();
    expect(configuration.shadowConnectionString).toBeUndefined();
    expect(configuration.ssl.mode).toBe('disable');
  });
});
