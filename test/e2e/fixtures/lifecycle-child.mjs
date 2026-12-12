import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ShutdownSignal } from '@nestjs/common';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { AppModule } from '../../../dist/app.module.js';
import { installRequestContextMiddleware } from '../../../dist/common/request-context.module.js';
import { configureApi } from '../../../dist/config/configure-api.js';
import { ApplicationLoggerService } from '../../../dist/infrastructure/logging/application-logger.service.js';
import { ApplicationLifecycleService } from '../../../dist/infrastructure/lifecycle/lifecycle.service.js';
import { RequestDrainService } from '../../../dist/infrastructure/lifecycle/request-drain.service.js';
import { installRequestDrainMiddleware } from '../../../dist/infrastructure/lifecycle/request-drain.middleware.js';
import {
  applySecurityApplicationSettings,
  installSecurityBodyMiddlewares,
  installSecurityResponseMiddlewares,
} from '../../../dist/infrastructure/security/security.setup.js';
import { setupSwagger } from '../../../dist/infrastructure/swagger/swagger.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    bufferLogs: true,
    bodyParser: false,
  });
  app.useLogger(app.get(NestPinoLogger));

  const configService = app.get(ConfigService);
  const config = configService.getOrThrow('app');
  const security = configService.getOrThrow('security');
  const swagger = configService.getOrThrow('swagger');
  const logger = app.get(ApplicationLoggerService);

  app.enableShutdownHooks(
    [ShutdownSignal.SIGTERM, ShutdownSignal.SIGINT],
    { useProcessExit: true },
  );
  applySecurityApplicationSettings(app, security);
  installRequestContextMiddleware(app);
  installSecurityResponseMiddlewares(app, security, logger);
  installRequestDrainMiddleware(app, app.get(RequestDrainService), config.apiPrefix);
  installSecurityBodyMiddlewares(app, security, logger);
  app.use('/api/v1/lifecycle-test/slow', (_request, response) => {
    response.status(200).setHeader('X-Test-Request-Started', 'true');
    response.setHeader('Content-Type', 'text/plain');
    response.flushHeaders();
    setTimeout(() => response.end('drained'), 500);
  });
  configureApi(app, config);
  setupSwagger(app, config, swagger);
  await app.init();
  await app.listen(config.port, config.host);
  app.get(ApplicationLifecycleService).markReady();
  process.on('message', (message) => {
    if (
      typeof message === 'object' &&
      message !== null &&
      'signal' in message &&
      (message.signal === 'SIGTERM' || message.signal === 'SIGINT')
    ) {
      process.emit(message.signal, message.signal);
    }
  });
  process.stdout.write(`LIFECYCLE_READY:${config.port}\n`);
}

void bootstrap().catch((error) => {
  const errorName = error instanceof Error ? error.name : 'UnknownError';
  const errorMessage = error instanceof Error ? error.message : 'unknown failure';
  process.stderr.write(`Lifecycle test child failed to start (${errorName}): ${errorMessage}\n`);
  process.exitCode = 1;
});
