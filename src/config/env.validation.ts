import { Transform, plainToInstance } from 'class-transformer';
import {
  IsEnum,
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
}

export interface ValidatedEnvironment {
  NODE_ENV: Environment;
  APP_NAME: string;
  APP_HOST: string;
  APP_PORT: number;
  API_PREFIX: string;
  API_VERSION: string;
}

const defaults: ValidatedEnvironment = {
  NODE_ENV: Environment.Development,
  APP_NAME: 'Bakery Backend',
  APP_HOST: '0.0.0.0',
  APP_PORT: 3000,
  API_PREFIX: 'api',
  API_VERSION: '1',
};

export function validateEnvironment(
  config: Readonly<Record<string, unknown>>,
): ValidatedEnvironment {
  const input = {
    NODE_ENV:
      config.NODE_ENV === undefined ? defaults.NODE_ENV : config.NODE_ENV,
    APP_NAME:
      config.APP_NAME === undefined ? defaults.APP_NAME : config.APP_NAME,
    APP_HOST:
      config.APP_HOST === undefined ? defaults.APP_HOST : config.APP_HOST,
    APP_PORT:
      config.APP_PORT === undefined ? defaults.APP_PORT : config.APP_PORT,
    API_PREFIX:
      config.API_PREFIX === undefined ? defaults.API_PREFIX : config.API_PREFIX,
    API_VERSION:
      config.API_VERSION === undefined
        ? defaults.API_VERSION
        : config.API_VERSION,
  };
  const environment = plainToInstance(EnvironmentVariables, input, {
    enableImplicitConversion: false,
  });
  const errors = validateSync(environment, { skipMissingProperties: false });

  if (errors.length > 0) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}).map(
        (message) => `${error.property}: ${message}`,
      ),
    );

    throw new Error(
      `Invalid environment configuration: ${messages.join('; ')}`,
    );
  }

  return {
    NODE_ENV: environment.NODE_ENV,
    APP_NAME: environment.APP_NAME,
    APP_HOST: environment.APP_HOST,
    APP_PORT: environment.APP_PORT,
    API_PREFIX: environment.API_PREFIX,
    API_VERSION: environment.API_VERSION,
  };
}
