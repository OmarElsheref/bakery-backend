import { registerAs } from '@nestjs/config';
import type { LifecycleConfiguration } from './configuration.interface.js';
import { validateEnvironment } from './env.validation.js';

export const lifecycleConfig = registerAs(
  'lifecycle',
  (): LifecycleConfiguration =>
    createLifecycleConfiguration(validateEnvironment(process.env)),
);

export function createLifecycleConfiguration(
  environment: ReturnType<typeof validateEnvironment>,
): LifecycleConfiguration {
  return { shutdownTimeoutMs: environment.SHUTDOWN_TIMEOUT_MS };
}

