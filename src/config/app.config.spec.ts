import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Test, type TestingModule } from '@nestjs/testing';
import { Environment } from '../common/enums/environment.enum.js';
import {
  createAppConfigModuleOptions,
  createAppConfiguration,
} from './app.config.js';
import { appConfig } from './app.config.js';
import { databaseConfig } from './database.config.js';
import type { ConfigType } from '@nestjs/config';
import { validateEnvironment } from './env.validation.js';
import { getEnvironmentFilePaths } from './environment-files.js';
import { createLoggingConfiguration } from './logging.config.js';

const environmentKeys = [
  'NODE_ENV',
  'APP_NAME',
  'APP_HOST',
  'APP_PORT',
  'API_PREFIX',
  'API_VERSION',
  'LOG_LEVEL',
  'LOG_PRETTY',
  'LOG_HTTP_REQUESTS',
  'LOG_SLOW_REQUEST_THRESHOLD_MS',
  'SWAGGER_ENABLED',
  'SWAGGER_TITLE',
  'SWAGGER_DESCRIPTION',
  'SWAGGER_VERSION',
  'SWAGGER_PATH',
  'HEALTH_CHECK_TIMEOUT_MS',
  'SHUTDOWN_TIMEOUT_MS',
  'DATABASE_URL',
  'TEST_DATABASE_URL',
  'DB_POOL_MAX',
  'DB_POOL_MIN',
  'DB_CONNECTION_TIMEOUT_MS',
  'DB_IDLE_TIMEOUT_MS',
  'DB_STATEMENT_TIMEOUT_MS',
  'DB_SSL_MODE',
  'DB_SSL_CA_PATH',
  'DB_APPLICATION_NAME',
  'DB_CONNECT_MAX_ATTEMPTS',
  'DB_CONNECT_RETRY_INITIAL_DELAY_MS',
  'DB_CONNECT_RETRY_MAX_DELAY_MS',
  'DB_CONNECT_STARTUP_TIMEOUT_MS',
] as const;

describe('application configuration', () => {
  it('maps validated environment values to the app namespace', () => {
    const configuration = createAppConfiguration(
      validateEnvironment({
        NODE_ENV: Environment.Test,
        APP_NAME: 'Test Bakery',
        APP_HOST: 'localhost',
        APP_PORT: '4300',
        API_PREFIX: 'backend',
        API_VERSION: '2',
      }),
    );

    expect(configuration).toEqual({
      appName: 'Test Bakery',
      environment: Environment.Test,
      host: 'localhost',
      port: 4300,
      apiPrefix: 'backend',
      defaultApiVersion: '2',
    });
    expect(typeof configuration.port).toBe('number');
    expect(typeof configuration.defaultApiVersion).toBe('string');
  });

  it('creates the default application configuration from missing values', () => {
    expect(createAppConfiguration(validateEnvironment({}))).toEqual({
      appName: 'Bakery Backend',
      environment: Environment.Development,
      host: '0.0.0.0',
      port: 3000,
      apiPrefix: 'api',
      defaultApiVersion: '1',
    });
  });

  it('maps validated logging values to the logging namespace', () => {
    expect(
      createLoggingConfiguration(
        validateEnvironment({
          NODE_ENV: Environment.Production,
          APP_NAME: 'Bakery API',
          LOG_LEVEL: 'warn',
          LOG_PRETTY: 'false',
          LOG_HTTP_REQUESTS: 'true',
          LOG_SLOW_REQUEST_THRESHOLD_MS: '2500',
          CORS_ENABLED: 'false',
          DATABASE_URL: 'postgresql://config-test@localhost/bakery',
        }),
      ),
    ).toEqual({
      appName: 'Bakery API',
      environment: Environment.Production,
      level: 'warn',
      pretty: false,
      httpRequests: true,
      slowRequestThresholdMs: 2_500,
    });
  });

  it('loads the correct environment files in precedence order', () => {
    expect(getEnvironmentFilePaths(Environment.Development)).toEqual([
      '.env.development.local',
      '.env.development',
      '.env.local',
      '.env',
    ]);
    expect(getEnvironmentFilePaths(Environment.Test)).toEqual([
      '.env.test.local',
      '.env.test',
      '.env.local',
      '.env',
    ]);
    expect(getEnvironmentFilePaths(Environment.Production)).toEqual([]);
    expect(getEnvironmentFilePaths(undefined)).toEqual(
      getEnvironmentFilePaths(Environment.Development),
    );
  });

  it('disables env files in production and enables global cached configuration', () => {
    const options = createAppConfigModuleOptions(Environment.Production);

    expect(options).toMatchObject({
      isGlobal: true,
      cache: true,
      ignoreEnvFile: true,
      envFilePath: [],
      override: false,
      skipProcessEnv: true,
    });
  });

  it('gives runtime environment values precedence over local env files', async () => {
    const originalEnvironment = new Map(
      environmentKeys.map((key) => [key, process.env[key]] as const),
    );
    const directory = await mkdtemp(join(tmpdir(), 'bakery-config-test-'));
    const envFilePath = join(directory, '.env.test');
    let testingModule: TestingModule | undefined;

    for (const key of environmentKeys) {
      delete process.env[key];
    }
    process.env.NODE_ENV = Environment.Test;
    process.env.APP_NAME = 'Runtime Bakery';
      process.env.DB_POOL_MAX = '7';

    try {
      await writeFile(
        envFilePath,
        'APP_NAME=File Bakery\nAPP_PORT=4567\nLOG_LEVEL=error\nDB_POOL_MAX=5\n',
        'utf8',
      );
      const options = createAppConfigModuleOptions(Environment.Test);
      testingModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            ...options,
            isGlobal: false,
            envFilePath: [envFilePath],
          }),
        ],
      }).compile();

      const configuration = testingModule
        .get(ConfigService)
        .getOrThrow<ConfigType<typeof appConfig>>('app');

      expect(configuration.appName).toBe('Runtime Bakery');
      expect(configuration.port).toBe(4567);
      expect(validateEnvironment(process.env).LOG_LEVEL).toBe('error');
      expect(
        testingModule
          .get(ConfigService)
          .getOrThrow<ConfigType<typeof databaseConfig>>('database').pool.max,
      ).toBe(7);
    } finally {
      try {
        await testingModule?.close();
      } finally {
        try {
          await rm(directory, { recursive: true, force: true });
        } finally {
          for (const key of environmentKeys) {
            const value = originalEnvironment.get(key);
            if (value === undefined) {
              delete process.env[key];
            } else {
              process.env[key] = value;
            }
          }
        }
      }
    }
  });
});
