import { registerAs, type ConfigModuleOptions } from '@nestjs/config';
import { Environment } from '../common/enums/environment.enum.js';
import type { AppConfiguration } from './configuration.interface.js';
import { getEnvironmentFilePaths } from './environment-files.js';
import { loggingConfig } from './logging.config.js';
import { securityConfig } from './security.config.js';
import { swaggerConfig } from './swagger.config.js';
import { healthConfig } from './health.config.js';
import { lifecycleConfig } from './lifecycle.config.js';
import { databaseConfig } from './database.config.js';
import {
  validateEnvironment,
  type ValidatedEnvironment,
} from './env.validation.js';

export const appConfig = registerAs('app', (): AppConfiguration =>
  createAppConfiguration(validateEnvironment(process.env)),
);

export function createAppConfiguration(
  environment: ValidatedEnvironment,
): AppConfiguration {
  return {
    appName: environment.APP_NAME,
    environment: environment.NODE_ENV,
    host: environment.APP_HOST,
    port: environment.APP_PORT,
    apiPrefix: environment.API_PREFIX,
    defaultApiVersion: environment.API_VERSION,
  };
}

export function createAppConfigModuleOptions(
  environment: string | undefined = process.env.NODE_ENV,
): ConfigModuleOptions {
  return {
    isGlobal: true,
    cache: true,
    envFilePath: getEnvironmentFilePaths(environment),
    ignoreEnvFile: environment === Environment.Production,
    override: false,
    skipProcessEnv: true,
    load: [
      appConfig,
      loggingConfig,
      securityConfig,
      swaggerConfig,
      healthConfig,
      lifecycleConfig,
      databaseConfig,
    ],
  };
}
