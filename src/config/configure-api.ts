import { VersioningType, type INestApplication } from '@nestjs/common';
import type { AppConfiguration } from './configuration.interface.js';

export function configureApi(
  app: INestApplication,
  config: AppConfiguration,
): void {
  app.setGlobalPrefix(config.apiPrefix);
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: config.defaultApiVersion,
  });
}
