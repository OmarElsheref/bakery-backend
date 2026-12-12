import { registerAs } from '@nestjs/config';
import type { HealthConfiguration } from './configuration.interface.js';
import { validateEnvironment } from './env.validation.js';

export const healthConfig = registerAs(
  'health',
  (): HealthConfiguration =>
    createHealthConfiguration(validateEnvironment(process.env)),
);

export function createHealthConfiguration(
  environment: ReturnType<typeof validateEnvironment>,
): HealthConfiguration {
  return { timeoutMs: environment.HEALTH_CHECK_TIMEOUT_MS };
}

