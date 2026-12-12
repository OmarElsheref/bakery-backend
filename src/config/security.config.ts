import { registerAs } from '@nestjs/config';
import type { SecurityConfiguration } from './configuration.interface.js';
import { validateEnvironment } from './env.validation.js';

export const securityConfig = registerAs(
  'security',
  (): SecurityConfiguration =>
    createSecurityConfiguration(validateEnvironment(process.env)),
);

export function createSecurityConfiguration(
  environment: ReturnType<typeof validateEnvironment>,
): SecurityConfiguration {
  return {
    environment: environment.NODE_ENV,
    helmetEnabled: environment.SECURITY_HELMET_ENABLED,
    cors: {
      enabled: environment.CORS_ENABLED,
      allowedOrigins: environment.CORS_ALLOWED_ORIGINS,
      credentials: environment.CORS_CREDENTIALS,
      maxAgeSeconds: environment.CORS_MAX_AGE_SECONDS,
    },
    rateLimit: {
      enabled: environment.RATE_LIMIT_ENABLED,
      short: {
        ttlMs: environment.RATE_LIMIT_SHORT_TTL_MS,
        limit: environment.RATE_LIMIT_SHORT_MAX,
      },
      medium: {
        ttlMs: environment.RATE_LIMIT_MEDIUM_TTL_MS,
        limit: environment.RATE_LIMIT_MEDIUM_MAX,
      },
      long: {
        ttlMs: environment.RATE_LIMIT_LONG_TTL_MS,
        limit: environment.RATE_LIMIT_LONG_MAX,
      },
    },
    requestBody: {
      jsonLimitBytes: environment.REQUEST_JSON_LIMIT_BYTES,
      urlencodedLimitBytes: environment.REQUEST_URLENCODED_LIMIT_BYTES,
      urlencodedParameterLimit: environment.REQUEST_URLENCODED_PARAMETER_LIMIT,
    },
    trustedProxy: environment.TRUST_PROXY,
  };
}
