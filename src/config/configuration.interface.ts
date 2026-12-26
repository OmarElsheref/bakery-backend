import type { Environment } from '../common/enums/environment.enum.js';

export interface AppConfiguration {
  appName: string;
  environment: Environment;
  host: string;
  port: number;
  apiPrefix: string;
  defaultApiVersion: string;
}

export interface LoggingConfiguration {
  appName: string;
  environment: Environment;
  level: import('./env.validation.js').SupportedLogLevel;
  pretty: boolean;
  httpRequests: boolean;
  slowRequestThresholdMs: number;
}

export interface RateLimitPolicyConfiguration {
  ttlMs: number;
  limit: number;
}

export interface SecurityConfiguration {
  environment: Environment;
  helmetEnabled: boolean;
  cors: {
    enabled: boolean;
    allowedOrigins: string[];
    credentials: boolean;
    maxAgeSeconds: number;
  };
  rateLimit: {
    enabled: boolean;
    short: RateLimitPolicyConfiguration;
    medium: RateLimitPolicyConfiguration;
    long: RateLimitPolicyConfiguration;
  };
  requestBody: {
    jsonLimitBytes: number;
    urlencodedLimitBytes: number;
    urlencodedParameterLimit: number;
  };
  trustedProxy: false | string[];
}

export interface SwaggerConfiguration {
  enabled: boolean;
  title: string;
  description: string;
  version: string;
  path: string;
}

export interface HealthConfiguration {
  timeoutMs: number;
}

export interface LifecycleConfiguration {
  shutdownTimeoutMs: number;
}

export interface DatabaseConfiguration {
  environment: Environment;
  connectionString: string | undefined;
  migrationConnectionString: string | undefined;
  testConnectionString: string | undefined;
  shadowConnectionString: string | undefined;
  applicationName: string;
  pool: {
    max: number;
    min: number;
    connectionTimeoutMillis: number;
    idleTimeoutMillis: number;
    statementTimeoutMillis: number;
  };
  ssl: {
    mode: import('./database.validation.js').DatabaseSslMode;
    caPath: string | undefined;
  };
  lifecycle: {
    connectMaxAttempts: number;
    connectRetryInitialDelayMs: number;
    connectRetryMaxDelayMs: number;
    connectStartupTimeoutMs: number;
  };
}
