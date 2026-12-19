import { Transform, plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  MaxLength,
  Matches,
  Max,
  Min,
  Validate,
  ValidatorConstraint,
  type ValidatorConstraintInterface,
  validateSync,
} from 'class-validator';
import { isFQDN, isIP } from 'class-validator';
import { Environment } from '../common/enums/environment.enum.js';
import type { LocalizedMessage } from '../common/interfaces/localized-message.interface.js';
import { parseCorsAllowedOrigins } from '../common/utils/cors-origin.util.js';
import { parseTrustedProxyConfiguration } from '../common/utils/security.util.js';
import { isSafeSwaggerPathSegment } from '../common/utils/swagger-path.util.js';
import {
  validateDatabaseEnvironment,
  type DatabaseEnvironmentConfiguration,
} from './database.validation.js';

export const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
] as const;

export type SupportedLogLevel = (typeof LOG_LEVELS)[number];

export const DEFAULT_SLOW_REQUEST_THRESHOLD_MS = 1_000;
export const MAX_SLOW_REQUEST_THRESHOLD_MS = 300_000;
export const MAX_SECURITY_TTL_MS = 604_800_000;
export const MAX_RATE_LIMIT_COUNT = 1_000_000;
export const MAX_JSON_BODY_LIMIT_BYTES = 10_485_760;
export const MAX_URLENCODED_BODY_LIMIT_BYTES = 1_048_576;
export const MAX_URLENCODED_PARAMETER_LIMIT = 1_000;
export const MAX_CORS_MAX_AGE_SECONDS = 86_400;
export const MAX_HEALTH_CHECK_TIMEOUT_MS = 30_000;
export const MAX_SHUTDOWN_TIMEOUT_MS = 300_000;

@ValidatorConstraint({ name: 'isHostnameOrIp', async: false })
class HostnameOrIpConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return (
      typeof value === 'string' &&
      (isIP(value) ||
        isFQDN(value, { require_tld: false, allow_underscores: false }))
    );
  }
}

@ValidatorConstraint({ name: 'isTrustedProxyConfiguration', async: false })
class TrustedProxyConfigurationConstraint
  implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    try {
      parseTrustedProxyConfiguration(value);
      return true;
    } catch {
      return false;
    }
  }
}

@ValidatorConstraint({ name: 'isSafeSwaggerPathSegment', async: false })
class SwaggerPathConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return isSafeSwaggerPathSegment(value);
  }
}

export class EnvironmentVariables {
  @IsEnum(Environment, { message: 'must be development, production, or test' })
  NODE_ENV!: Environment;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/, {
    message: 'must contain at least one non-whitespace character',
  })
  APP_NAME!: string;

  @IsString()
  @Validate(HostnameOrIpConstraint, {
    message: 'must be a valid hostname or IP address',
  })
  APP_HOST!: string;

  @Transform(({ value }: { value: unknown }) => {
    if (typeof value === 'number') {
      return value;
    }
    if (typeof value === 'string' && /^[+-]?\d+$/.test(value)) {
      return Number(value);
    }
    return value;
  })
  @IsInt({ message: 'must be an integer' })
  @Min(1, { message: 'must be at least 1' })
  @Max(65535, { message: 'must be at most 65535' })
  APP_PORT!: number;

  @IsString()
  @Matches(/^(?!\.{1,2}$)[A-Za-z0-9_-][A-Za-z0-9._~-]*$/, {
    message:
      'must be one non-empty URL path segment without slashes or reserved characters',
  })
  API_PREFIX!: string;

  @IsString()
  @Matches(/^[1-9]\d*$/, {
    message: 'must be a positive integer string without a v prefix',
  })
  API_VERSION!: string;

  @IsIn(LOG_LEVELS)
  LOG_LEVEL!: SupportedLogLevel;

  @IsBoolean()
  LOG_PRETTY!: boolean;

  @IsBoolean()
  LOG_HTTP_REQUESTS!: boolean;

  @Transform(({ value }: { value: unknown }) => parsePositiveInteger(value))
  @IsInt()
  @Min(1)
  @Max(MAX_SLOW_REQUEST_THRESHOLD_MS)
  LOG_SLOW_REQUEST_THRESHOLD_MS!: number;

  @Transform(({ value }: { value: unknown }) => parseBoolean(value))
  @IsBoolean({ message: 'must be the literal true or false' })
  SECURITY_HELMET_ENABLED!: boolean;

  @Transform(({ value }: { value: unknown }) => parseBoolean(value))
  @IsBoolean({ message: 'must be the literal true or false' })
  CORS_ENABLED!: boolean;

  @IsString({ message: 'must be a comma-separated origin list' })
  CORS_ALLOWED_ORIGINS!: string;

  @Transform(({ value }: { value: unknown }) => parseBoolean(value))
  @IsBoolean({ message: 'must be the literal true or false' })
  CORS_CREDENTIALS!: boolean;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(0)
  @Max(MAX_CORS_MAX_AGE_SECONDS)
  CORS_MAX_AGE_SECONDS!: number;

  @Transform(({ value }: { value: unknown }) => parseBoolean(value))
  @IsBoolean({ message: 'must be the literal true or false' })
  RATE_LIMIT_ENABLED!: boolean;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_SECURITY_TTL_MS)
  RATE_LIMIT_SHORT_TTL_MS!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_RATE_LIMIT_COUNT)
  RATE_LIMIT_SHORT_MAX!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_SECURITY_TTL_MS)
  RATE_LIMIT_MEDIUM_TTL_MS!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_RATE_LIMIT_COUNT)
  RATE_LIMIT_MEDIUM_MAX!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_SECURITY_TTL_MS)
  RATE_LIMIT_LONG_TTL_MS!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_RATE_LIMIT_COUNT)
  RATE_LIMIT_LONG_MAX!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_JSON_BODY_LIMIT_BYTES)
  REQUEST_JSON_LIMIT_BYTES!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_URLENCODED_BODY_LIMIT_BYTES)
  REQUEST_URLENCODED_LIMIT_BYTES!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_URLENCODED_PARAMETER_LIMIT)
  REQUEST_URLENCODED_PARAMETER_LIMIT!: number;

  @IsString({ message: 'must be false or a comma-separated IP/CIDR allowlist' })
  @Validate(TrustedProxyConfigurationConstraint, {
    message: 'must contain only explicit IP addresses or CIDR ranges; /0 and wildcards are not allowed',
  })
  TRUST_PROXY!: string;

  @Transform(({ value }: { value: unknown }) => parseBoolean(value))
  @IsBoolean({ message: 'must be the literal true or false' })
  SWAGGER_ENABLED!: boolean;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/u, { message: 'must contain a non-whitespace character' })
  @MaxLength(160)
  SWAGGER_TITLE!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/\S/u, { message: 'must contain a non-whitespace character' })
  @MaxLength(2_000)
  SWAGGER_DESCRIPTION!: string;

  @IsString()
  @MaxLength(64)
  @Matches(
    /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:[-+][0-9A-Za-z.-]+)?$/u,
    { message: 'must be a semantic version such as 1.0.0' },
  )
  SWAGGER_VERSION!: string;

  @IsString()
  @Validate(SwaggerPathConstraint, {
    message: 'must be one safe, non-reserved URL path segment',
  })
  SWAGGER_PATH!: string;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_HEALTH_CHECK_TIMEOUT_MS)
  HEALTH_CHECK_TIMEOUT_MS!: number;

  @Transform(({ value }: { value: unknown }) => parseStrictInteger(value))
  @IsInt({ message: 'must be a safe integer' })
  @Min(1)
  @Max(MAX_SHUTDOWN_TIMEOUT_MS)
  SHUTDOWN_TIMEOUT_MS!: number;
}

export interface ValidatedEnvironment extends DatabaseEnvironmentConfiguration {
  NODE_ENV: Environment;
  APP_NAME: string;
  APP_HOST: string;
  APP_PORT: number;
  API_PREFIX: string;
  API_VERSION: string;
  LOG_LEVEL: SupportedLogLevel;
  LOG_PRETTY: boolean;
  LOG_HTTP_REQUESTS: boolean;
  LOG_SLOW_REQUEST_THRESHOLD_MS: number;
  SECURITY_HELMET_ENABLED: boolean;
  CORS_ENABLED: boolean;
  CORS_ALLOWED_ORIGINS: string[];
  CORS_CREDENTIALS: boolean;
  CORS_MAX_AGE_SECONDS: number;
  RATE_LIMIT_ENABLED: boolean;
  RATE_LIMIT_SHORT_TTL_MS: number;
  RATE_LIMIT_SHORT_MAX: number;
  RATE_LIMIT_MEDIUM_TTL_MS: number;
  RATE_LIMIT_MEDIUM_MAX: number;
  RATE_LIMIT_LONG_TTL_MS: number;
  RATE_LIMIT_LONG_MAX: number;
  REQUEST_JSON_LIMIT_BYTES: number;
  REQUEST_URLENCODED_LIMIT_BYTES: number;
  REQUEST_URLENCODED_PARAMETER_LIMIT: number;
  TRUST_PROXY: false | string[];
  SWAGGER_ENABLED: boolean;
  SWAGGER_TITLE: string;
  SWAGGER_DESCRIPTION: string;
  SWAGGER_VERSION: string;
  SWAGGER_PATH: string;
  HEALTH_CHECK_TIMEOUT_MS: number;
  SHUTDOWN_TIMEOUT_MS: number;
}

export class EnvironmentConfigurationError extends Error {
  readonly localizedMessages: readonly LocalizedMessage[];

  constructor(
    message: string,
    localizedMessages: readonly LocalizedMessage[],
  ) {
    super(message);
    this.name = 'EnvironmentConfigurationError';
    this.localizedMessages = localizedMessages;
  }
}

const appDefaults = {
  NODE_ENV: Environment.Development,
  APP_NAME: 'Bakery Backend',
  APP_HOST: '0.0.0.0',
  APP_PORT: 3000,
  API_PREFIX: 'api',
  API_VERSION: '1',
} as const;

function getLoggingDefaults(
  environment: Environment,
): Pick<
  ValidatedEnvironment,
  | 'LOG_LEVEL'
  | 'LOG_PRETTY'
  | 'LOG_HTTP_REQUESTS'
  | 'LOG_SLOW_REQUEST_THRESHOLD_MS'
> {
  switch (environment) {
    case Environment.Production:
      return {
        LOG_LEVEL: 'info',
        LOG_PRETTY: false,
        LOG_HTTP_REQUESTS: true,
        LOG_SLOW_REQUEST_THRESHOLD_MS: DEFAULT_SLOW_REQUEST_THRESHOLD_MS,
      };
    case Environment.Test:
      return {
        LOG_LEVEL: 'silent',
        LOG_PRETTY: false,
        LOG_HTTP_REQUESTS: false,
        LOG_SLOW_REQUEST_THRESHOLD_MS: DEFAULT_SLOW_REQUEST_THRESHOLD_MS,
      };
    case Environment.Development:
    default:
      return {
        LOG_LEVEL: 'debug',
        LOG_PRETTY: true,
        LOG_HTTP_REQUESTS: true,
        LOG_SLOW_REQUEST_THRESHOLD_MS: DEFAULT_SLOW_REQUEST_THRESHOLD_MS,
      };
  }
}

interface SecurityEnvironmentDefaults {
  SECURITY_HELMET_ENABLED: boolean;
  CORS_ENABLED: boolean;
  CORS_ALLOWED_ORIGINS: string;
  CORS_CREDENTIALS: boolean;
  CORS_MAX_AGE_SECONDS: number;
  RATE_LIMIT_ENABLED: boolean;
  RATE_LIMIT_SHORT_TTL_MS: number;
  RATE_LIMIT_SHORT_MAX: number;
  RATE_LIMIT_MEDIUM_TTL_MS: number;
  RATE_LIMIT_MEDIUM_MAX: number;
  RATE_LIMIT_LONG_TTL_MS: number;
  RATE_LIMIT_LONG_MAX: number;
  REQUEST_JSON_LIMIT_BYTES: number;
  REQUEST_URLENCODED_LIMIT_BYTES: number;
  REQUEST_URLENCODED_PARAMETER_LIMIT: number;
  TRUST_PROXY: string;
}

function getSecurityDefaults(
  environment: Environment,
): SecurityEnvironmentDefaults {
  return {
    SECURITY_HELMET_ENABLED: true,
    CORS_ENABLED: true,
    CORS_ALLOWED_ORIGINS:
      environment === Environment.Production
        ? ''
        : 'http://localhost:4200',
    CORS_CREDENTIALS: false,
    CORS_MAX_AGE_SECONDS: 600,
    RATE_LIMIT_ENABLED: environment !== Environment.Test,
    RATE_LIMIT_SHORT_TTL_MS: 1_000,
    RATE_LIMIT_SHORT_MAX: 10,
    RATE_LIMIT_MEDIUM_TTL_MS: 60_000,
    RATE_LIMIT_MEDIUM_MAX: 60,
    RATE_LIMIT_LONG_TTL_MS: 3_600_000,
    RATE_LIMIT_LONG_MAX: 1_000,
    REQUEST_JSON_LIMIT_BYTES: 1_048_576,
    REQUEST_URLENCODED_LIMIT_BYTES: 102_400,
    REQUEST_URLENCODED_PARAMETER_LIMIT: 100,
    TRUST_PROXY: 'false',
  };
}

function getSwaggerEnabledDefault(environment: Environment): boolean {
  return environment === Environment.Development;
}

function parseBoolean(value: unknown): unknown {
  if (value === true || value === false) {
    return value;
  }
  if (value === 'true') {
    return true;
  }
  if (value === 'false') {
    return false;
  }
  return value;
}

function parsePositiveInteger(value: unknown): unknown {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? value : String(value);
  }
  if (typeof value !== 'string' || !/^\d+$/u.test(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : value;
}

function parseStrictInteger(value: unknown): unknown {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) ? value : String(value);
  }
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d*)$/u.test(value)) {
    return value;
  }
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) ? parsed : value;
}

export function validateEnvironment(
  config: Readonly<Record<string, unknown>>,
): ValidatedEnvironment {
  const rawEnvironment =
    config.NODE_ENV === undefined ? appDefaults.NODE_ENV : config.NODE_ENV;
  const environment = Object.values(Environment).includes(
    rawEnvironment as Environment,
  )
    ? (rawEnvironment as Environment)
    : Environment.Development;
  const loggingDefaults = getLoggingDefaults(environment);
  const securityDefaults = getSecurityDefaults(environment);
  const swaggerEnabledDefault = getSwaggerEnabledDefault(environment);
  const input = {
    NODE_ENV: rawEnvironment,
    APP_NAME:
      config.APP_NAME === undefined ? appDefaults.APP_NAME : config.APP_NAME,
    APP_HOST:
      config.APP_HOST === undefined ? appDefaults.APP_HOST : config.APP_HOST,
    APP_PORT:
      config.APP_PORT === undefined ? appDefaults.APP_PORT : config.APP_PORT,
    API_PREFIX:
      config.API_PREFIX === undefined
        ? appDefaults.API_PREFIX
        : config.API_PREFIX,
    API_VERSION:
      config.API_VERSION === undefined
        ? appDefaults.API_VERSION
        : config.API_VERSION,
    LOG_LEVEL:
      config.LOG_LEVEL === undefined
        ? loggingDefaults.LOG_LEVEL
        : config.LOG_LEVEL,
    LOG_PRETTY: parseBoolean(
      config.LOG_PRETTY === undefined
        ? loggingDefaults.LOG_PRETTY
        : config.LOG_PRETTY,
    ),
    LOG_HTTP_REQUESTS: parseBoolean(
      config.LOG_HTTP_REQUESTS === undefined
        ? loggingDefaults.LOG_HTTP_REQUESTS
        : config.LOG_HTTP_REQUESTS,
    ),
    LOG_SLOW_REQUEST_THRESHOLD_MS:
      config.LOG_SLOW_REQUEST_THRESHOLD_MS === undefined
        ? loggingDefaults.LOG_SLOW_REQUEST_THRESHOLD_MS
        : config.LOG_SLOW_REQUEST_THRESHOLD_MS,
    SECURITY_HELMET_ENABLED: parseBoolean(
      config.SECURITY_HELMET_ENABLED === undefined
        ? securityDefaults.SECURITY_HELMET_ENABLED
        : config.SECURITY_HELMET_ENABLED,
    ),
    CORS_ENABLED: parseBoolean(
      config.CORS_ENABLED === undefined
        ? securityDefaults.CORS_ENABLED
        : config.CORS_ENABLED,
    ),
    CORS_ALLOWED_ORIGINS:
      config.CORS_ALLOWED_ORIGINS === undefined
        ? securityDefaults.CORS_ALLOWED_ORIGINS
        : config.CORS_ALLOWED_ORIGINS,
    CORS_CREDENTIALS: parseBoolean(
      config.CORS_CREDENTIALS === undefined
        ? securityDefaults.CORS_CREDENTIALS
        : config.CORS_CREDENTIALS,
    ),
    CORS_MAX_AGE_SECONDS:
      config.CORS_MAX_AGE_SECONDS === undefined
        ? securityDefaults.CORS_MAX_AGE_SECONDS
        : config.CORS_MAX_AGE_SECONDS,
    RATE_LIMIT_ENABLED: parseBoolean(
      config.RATE_LIMIT_ENABLED === undefined
        ? securityDefaults.RATE_LIMIT_ENABLED
        : config.RATE_LIMIT_ENABLED,
    ),
    RATE_LIMIT_SHORT_TTL_MS:
      config.RATE_LIMIT_SHORT_TTL_MS === undefined
        ? securityDefaults.RATE_LIMIT_SHORT_TTL_MS
        : config.RATE_LIMIT_SHORT_TTL_MS,
    RATE_LIMIT_SHORT_MAX:
      config.RATE_LIMIT_SHORT_MAX === undefined
        ? securityDefaults.RATE_LIMIT_SHORT_MAX
        : config.RATE_LIMIT_SHORT_MAX,
    RATE_LIMIT_MEDIUM_TTL_MS:
      config.RATE_LIMIT_MEDIUM_TTL_MS === undefined
        ? securityDefaults.RATE_LIMIT_MEDIUM_TTL_MS
        : config.RATE_LIMIT_MEDIUM_TTL_MS,
    RATE_LIMIT_MEDIUM_MAX:
      config.RATE_LIMIT_MEDIUM_MAX === undefined
        ? securityDefaults.RATE_LIMIT_MEDIUM_MAX
        : config.RATE_LIMIT_MEDIUM_MAX,
    RATE_LIMIT_LONG_TTL_MS:
      config.RATE_LIMIT_LONG_TTL_MS === undefined
        ? securityDefaults.RATE_LIMIT_LONG_TTL_MS
        : config.RATE_LIMIT_LONG_TTL_MS,
    RATE_LIMIT_LONG_MAX:
      config.RATE_LIMIT_LONG_MAX === undefined
        ? securityDefaults.RATE_LIMIT_LONG_MAX
        : config.RATE_LIMIT_LONG_MAX,
    REQUEST_JSON_LIMIT_BYTES:
      config.REQUEST_JSON_LIMIT_BYTES === undefined
        ? securityDefaults.REQUEST_JSON_LIMIT_BYTES
        : config.REQUEST_JSON_LIMIT_BYTES,
    REQUEST_URLENCODED_LIMIT_BYTES:
      config.REQUEST_URLENCODED_LIMIT_BYTES === undefined
        ? securityDefaults.REQUEST_URLENCODED_LIMIT_BYTES
        : config.REQUEST_URLENCODED_LIMIT_BYTES,
    REQUEST_URLENCODED_PARAMETER_LIMIT:
      config.REQUEST_URLENCODED_PARAMETER_LIMIT === undefined
        ? securityDefaults.REQUEST_URLENCODED_PARAMETER_LIMIT
        : config.REQUEST_URLENCODED_PARAMETER_LIMIT,
    TRUST_PROXY:
      config.TRUST_PROXY === undefined
        ? securityDefaults.TRUST_PROXY
        : config.TRUST_PROXY,
    SWAGGER_ENABLED: parseBoolean(
      config.SWAGGER_ENABLED === undefined
        ? swaggerEnabledDefault
        : config.SWAGGER_ENABLED,
    ),
    SWAGGER_TITLE:
      config.SWAGGER_TITLE === undefined
        ? 'Bakery & Dessert API'
        : config.SWAGGER_TITLE,
    SWAGGER_DESCRIPTION:
      config.SWAGGER_DESCRIPTION === undefined
        ? 'Bakery & Dessert Management System API'
        : config.SWAGGER_DESCRIPTION,
    SWAGGER_VERSION:
      config.SWAGGER_VERSION === undefined ? '1.0.0' : config.SWAGGER_VERSION,
    SWAGGER_PATH:
      config.SWAGGER_PATH === undefined ? 'docs' : config.SWAGGER_PATH,
    HEALTH_CHECK_TIMEOUT_MS:
      config.HEALTH_CHECK_TIMEOUT_MS === undefined
        ? 3_000
        : config.HEALTH_CHECK_TIMEOUT_MS,
    SHUTDOWN_TIMEOUT_MS:
      config.SHUTDOWN_TIMEOUT_MS === undefined
        ? 30_000
        : config.SHUTDOWN_TIMEOUT_MS,
  };
  const normalizedInput = {
    ...input,
    LOG_SLOW_REQUEST_THRESHOLD_MS: parsePositiveInteger(
      input.LOG_SLOW_REQUEST_THRESHOLD_MS,
    ),
    CORS_MAX_AGE_SECONDS: parseStrictInteger(input.CORS_MAX_AGE_SECONDS),
    RATE_LIMIT_SHORT_TTL_MS: parseStrictInteger(input.RATE_LIMIT_SHORT_TTL_MS),
    RATE_LIMIT_SHORT_MAX: parseStrictInteger(input.RATE_LIMIT_SHORT_MAX),
    RATE_LIMIT_MEDIUM_TTL_MS: parseStrictInteger(
      input.RATE_LIMIT_MEDIUM_TTL_MS,
    ),
    RATE_LIMIT_MEDIUM_MAX: parseStrictInteger(input.RATE_LIMIT_MEDIUM_MAX),
    RATE_LIMIT_LONG_TTL_MS: parseStrictInteger(input.RATE_LIMIT_LONG_TTL_MS),
    RATE_LIMIT_LONG_MAX: parseStrictInteger(input.RATE_LIMIT_LONG_MAX),
    REQUEST_JSON_LIMIT_BYTES: parseStrictInteger(
      input.REQUEST_JSON_LIMIT_BYTES,
    ),
    REQUEST_URLENCODED_LIMIT_BYTES: parseStrictInteger(
      input.REQUEST_URLENCODED_LIMIT_BYTES,
    ),
    REQUEST_URLENCODED_PARAMETER_LIMIT: parseStrictInteger(
      input.REQUEST_URLENCODED_PARAMETER_LIMIT,
    ),
    HEALTH_CHECK_TIMEOUT_MS: parseStrictInteger(input.HEALTH_CHECK_TIMEOUT_MS),
    SHUTDOWN_TIMEOUT_MS: parseStrictInteger(input.SHUTDOWN_TIMEOUT_MS),
  };
  const validated = plainToInstance(EnvironmentVariables, normalizedInput, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  const messages = errors.flatMap((error) =>
    Object.values(error.constraints ?? {}).map(
      (message) => error.property + ': ' + message,
    ),
  );

  let corsOrigins: string[] = [];
  try {
    corsOrigins = parseCorsAllowedOrigins(
      normalizedInput.CORS_ALLOWED_ORIGINS,
      environment,
      validated.CORS_ENABLED === true,
    );
  } catch (error) {
    messages.push(
      'CORS_ALLOWED_ORIGINS: ' +
      (error instanceof Error ? error.message : 'must be a valid origin list'),
    );
  }

  let trustedProxy: false | string[] = false;
  try {
    trustedProxy = parseTrustedProxyConfiguration(normalizedInput.TRUST_PROXY);
  } catch (error) {
    messages.push(
      'TRUST_PROXY: ' +
      (error instanceof Error
        ? error.message
        : 'must be false or an explicit proxy allowlist'),
    );
  }

  if (
    environment === Environment.Production &&
    validated.CORS_ENABLED === true &&
    config.CORS_ALLOWED_ORIGINS === undefined
  ) {
    messages.push(
      'CORS_ALLOWED_ORIGINS: must be explicitly configured when CORS is enabled in production',
    );
  }
  if (
    environment === Environment.Production &&
    validated.SECURITY_HELMET_ENABLED !== true
  ) {
    messages.push('SECURITY_HELMET_ENABLED: must be true in production');
  }
  if (
    environment === Environment.Production &&
    validated.RATE_LIMIT_ENABLED !== true
  ) {
    messages.push('RATE_LIMIT_ENABLED: must be true in production');
  }
  if (
    environment === Environment.Production &&
    validated.SWAGGER_ENABLED === true
  ) {
    messages.push(
      'SWAGGER_ENABLED: must be false in production until a protected documentation access strategy exists',
    );
  }
  if (
    typeof validated.SWAGGER_PATH === 'string' &&
    typeof validated.API_PREFIX === 'string' &&
    validated.SWAGGER_PATH.toLowerCase() === validated.API_PREFIX.toLowerCase()
  ) {
    messages.push('SWAGGER_PATH: must not equal API_PREFIX');
  }

  if (
    validated.NODE_ENV === Environment.Production &&
    validated.LOG_PRETTY === true
  ) {
    messages.push('LOG_PRETTY: must be false in production');
  }

  const databaseValidation = validateDatabaseEnvironment(
    config,
    validated.NODE_ENV,
  );
  messages.push(
    ...databaseValidation.issues.map(
      (issue) => `${issue.variable}: ${issue.localizedMessage.en}`,
    ),
  );

  if (messages.length > 0) {
    throw new EnvironmentConfigurationError(
      'Invalid environment configuration: ' + messages.join('; '),
      databaseValidation.issues.map((issue) => issue.localizedMessage),
    );
  }

  return {
    ...databaseValidation.configuration,
    NODE_ENV: validated.NODE_ENV,
    APP_NAME: validated.APP_NAME,
    APP_HOST: validated.APP_HOST,
    APP_PORT: validated.APP_PORT,
    API_PREFIX: validated.API_PREFIX,
    API_VERSION: validated.API_VERSION,
    LOG_LEVEL: validated.LOG_LEVEL,
    LOG_PRETTY: validated.LOG_PRETTY,
    LOG_HTTP_REQUESTS: validated.LOG_HTTP_REQUESTS,
    LOG_SLOW_REQUEST_THRESHOLD_MS: validated.LOG_SLOW_REQUEST_THRESHOLD_MS,
    SECURITY_HELMET_ENABLED: validated.SECURITY_HELMET_ENABLED,
    CORS_ENABLED: validated.CORS_ENABLED,
    CORS_ALLOWED_ORIGINS: corsOrigins,
    CORS_CREDENTIALS: validated.CORS_CREDENTIALS,
    CORS_MAX_AGE_SECONDS: validated.CORS_MAX_AGE_SECONDS,
    RATE_LIMIT_ENABLED: validated.RATE_LIMIT_ENABLED,
    RATE_LIMIT_SHORT_TTL_MS: validated.RATE_LIMIT_SHORT_TTL_MS,
    RATE_LIMIT_SHORT_MAX: validated.RATE_LIMIT_SHORT_MAX,
    RATE_LIMIT_MEDIUM_TTL_MS: validated.RATE_LIMIT_MEDIUM_TTL_MS,
    RATE_LIMIT_MEDIUM_MAX: validated.RATE_LIMIT_MEDIUM_MAX,
    RATE_LIMIT_LONG_TTL_MS: validated.RATE_LIMIT_LONG_TTL_MS,
    RATE_LIMIT_LONG_MAX: validated.RATE_LIMIT_LONG_MAX,
    REQUEST_JSON_LIMIT_BYTES: validated.REQUEST_JSON_LIMIT_BYTES,
    REQUEST_URLENCODED_LIMIT_BYTES: validated.REQUEST_URLENCODED_LIMIT_BYTES,
    REQUEST_URLENCODED_PARAMETER_LIMIT:
      validated.REQUEST_URLENCODED_PARAMETER_LIMIT,
    TRUST_PROXY: trustedProxy,
    SWAGGER_ENABLED: validated.SWAGGER_ENABLED,
    SWAGGER_TITLE: validated.SWAGGER_TITLE,
    SWAGGER_DESCRIPTION: validated.SWAGGER_DESCRIPTION,
    SWAGGER_VERSION: validated.SWAGGER_VERSION,
    SWAGGER_PATH: validated.SWAGGER_PATH,
    HEALTH_CHECK_TIMEOUT_MS: validated.HEALTH_CHECK_TIMEOUT_MS,
    SHUTDOWN_TIMEOUT_MS: validated.SHUTDOWN_TIMEOUT_MS,
  };
}
