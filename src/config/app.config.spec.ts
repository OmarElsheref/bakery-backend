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
import type { ConfigType } from '@nestjs/config';
import { validateEnvironment } from './env.validation.js';
import { getEnvironmentFilePaths } from './environment-files.js';

const environmentKeys = [
  'NODE_ENV',
  'APP_NAME',
  'APP_HOST',
  'APP_PORT',
  'API_PREFIX',
  'API_VERSION',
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

    try {
      await writeFile(
        envFilePath,
        'APP_NAME=File Bakery\nAPP_PORT=4567\n',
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
