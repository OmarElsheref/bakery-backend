import { Transform, plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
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
}

export interface ValidatedEnvironment {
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
  };
  const normalizedInput = {
    ...input,
    LOG_SLOW_REQUEST_THRESHOLD_MS: parsePositiveInteger(
      input.LOG_SLOW_REQUEST_THRESHOLD_MS,
    ),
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

  if (
    validated.NODE_ENV === Environment.Production &&
    validated.LOG_PRETTY === true
  ) {
    messages.push('LOG_PRETTY: must be false in production');
  }

  if (messages.length > 0) {
    throw new Error(
      'Invalid environment configuration: ' + messages.join('; '),
    );
  }

  return {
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
  };
}
