import { NestFactory } from '@nestjs/core';
import { ConfigService, type ConfigType } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { installRequestContextMiddleware } from './common/request-context.module.js';
import { appConfig } from './config/app.config.js';
import { securityConfig } from './config/security.config.js';
import { configureApi } from './config/configure-api.js';
import { ApplicationLoggerService } from './infrastructure/logging/application-logger.service.js';
import {
  applySecurityApplicationSettings,
  installSecurityMiddlewares,
} from './infrastructure/security/security.setup.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: false,
    bufferLogs: true,
    bodyParser: false,
  });
  app.useLogger(app.get(NestPinoLogger));
  const security = app
    .get(ConfigService)
    .getOrThrow<ConfigType<typeof securityConfig>>('security');
  applySecurityApplicationSettings(app, security);
  installRequestContextMiddleware(app);
  installSecurityMiddlewares(
    app,
    security,
    app.get(ApplicationLoggerService),
  );
  const config = app
    .get(ConfigService)
    .getOrThrow<ConfigType<typeof appConfig>>('app');

  configureApi(app, config);
  await app.listen(config.port, config.host);
}

void bootstrap().catch((error: unknown) => {
  const message =
    error instanceof Error ? error.message : 'Unknown bootstrap error';
  process.stderr.write(`Application bootstrap failed: ${message}\n`);
  process.exitCode = 1;
});
