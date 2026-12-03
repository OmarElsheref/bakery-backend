import { registerAs } from '@nestjs/config';
import type { LoggingConfiguration } from './configuration.interface.js';
import { validateEnvironment } from './env.validation.js';

export const loggingConfig = registerAs('logging', (): LoggingConfiguration =>
  createLoggingConfiguration(validateEnvironment(process.env)),
);

export function createLoggingConfiguration(
  environment: ReturnType<typeof validateEnvironment>,
): LoggingConfiguration {
  return {
    appName: environment.APP_NAME,
    environment: environment.NODE_ENV,
    level: environment.LOG_LEVEL,
    pretty: environment.LOG_PRETTY,
    httpRequests: environment.LOG_HTTP_REQUESTS,
    slowRequestThresholdMs: environment.LOG_SLOW_REQUEST_THRESHOLD_MS,
  };
}
