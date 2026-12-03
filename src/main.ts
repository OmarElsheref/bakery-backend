import { NestFactory } from '@nestjs/core';
import { ConfigService, type ConfigType } from '@nestjs/config';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { installRequestContextMiddleware } from './common/request-context.module.js';
import { appConfig } from './config/app.config.js';
import { configureApi } from './config/configure-api.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    bufferLogs: true,
  });
  app.useLogger(app.get(NestPinoLogger));
  installRequestContextMiddleware(app);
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
