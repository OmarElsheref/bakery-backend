import { registerAs } from '@nestjs/config';
import type { SwaggerConfiguration } from './configuration.interface.js';
import { validateEnvironment } from './env.validation.js';

export const swaggerConfig = registerAs(
  'swagger',
  (): SwaggerConfiguration =>
    createSwaggerConfiguration(validateEnvironment(process.env)),
);

export function createSwaggerConfiguration(
  environment: ReturnType<typeof validateEnvironment>,
): SwaggerConfiguration {
  return {
    enabled: environment.SWAGGER_ENABLED,
    title: environment.SWAGGER_TITLE,
    description: environment.SWAGGER_DESCRIPTION,
    version: environment.SWAGGER_VERSION,
    path: environment.SWAGGER_PATH,
  };
}

