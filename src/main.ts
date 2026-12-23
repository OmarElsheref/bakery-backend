import { ShutdownSignal } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService, type ConfigType } from '@nestjs/config';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger as NestPinoLogger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { installRequestContextMiddleware } from './common/request-context.module.js';
import { appConfig } from './config/app.config.js';
import { securityConfig } from './config/security.config.js';
import { swaggerConfig } from './config/swagger.config.js';
import { configureApi } from './config/configure-api.js';
import { ApplicationLoggerService } from './infrastructure/logging/application-logger.service.js';
import { ApplicationLifecycleService } from './infrastructure/lifecycle/lifecycle.service.js';
import { RequestDrainService } from './infrastructure/lifecycle/request-drain.service.js';
import { installRequestDrainMiddleware } from './infrastructure/lifecycle/request-drain.middleware.js';
import { setupSwagger } from './infrastructure/swagger/swagger.setup.js';
import { DatabaseStartupRetryError } from './database/database-startup-retry.js';
import {
  applySecurityApplicationSettings,
  installSecurityBodyMiddlewares,
  installSecurityResponseMiddlewares,
} from './infrastructure/security/security.setup.js';

async function bootstrap(): Promise<void> {
  let app: NestExpressApplication | undefined;
  let logger: ApplicationLoggerService | undefined;

  try {
    app = await NestFactory.create<NestExpressApplication>(AppModule, {
      abortOnError: false,
      bufferLogs: true,
      bodyParser: false,
    });
    app.useLogger(app.get(NestPinoLogger));
    const applicationLogger = app.get(ApplicationLoggerService);
    logger = applicationLogger;

    const configService = app.get(ConfigService);
    const config = configService.getOrThrow<ConfigType<typeof appConfig>>('app');
    const security = configService.getOrThrow<ConfigType<typeof securityConfig>>('security');
    const swagger = configService.getOrThrow<ConfigType<typeof swaggerConfig>>('swagger');
    const lifecycle = app.get(ApplicationLifecycleService);

    applicationLogger.info(
      {
        event: 'application.starting',
        appName: config.appName,
        environment: config.environment,
        apiPrefix: config.apiPrefix,
        apiVersion: config.defaultApiVersion,
      },
      'Application startup started',
    );

    app.enableShutdownHooks(
      [ShutdownSignal.SIGTERM, ShutdownSignal.SIGINT],
      { useProcessExit: true },
    );
    applySecurityApplicationSettings(app, security);
    installRequestContextMiddleware(app);
    installSecurityResponseMiddlewares(app, security, applicationLogger);
    installRequestDrainMiddleware(app, app.get(RequestDrainService), config.apiPrefix);
    installSecurityBodyMiddlewares(app, security, applicationLogger);
    configureApi(app, config);
    setupSwagger(app, config, swagger);

    await app.init();
    await app.listen(config.port, config.host);
    lifecycle.markReady();

    applicationLogger.info(
      {
        event: 'application.ready',
        appName: config.appName,
        environment: config.environment,
        host: config.host,
        port: config.port,
        apiPrefix: config.apiPrefix,
        apiVersion: config.defaultApiVersion,
        ...(swagger.enabled ? { swaggerPath: swagger.path } : {}),
      },
      'Application is ready to accept traffic',
    );
  } catch (error) {
    if (!(error instanceof DatabaseStartupRetryError)) {
      logger?.error(
        { event: 'application.startup.failed' },
        'Application startup failed',
      );
    }
    process.stderr.write('Application bootstrap failed. See application logs.\n');
    if (app === undefined) {
      process.exit(1);
    }
    try {
      await app.close();
    } catch {
      logger?.error(
        { event: 'application.startup.cleanup_failed' },
        'Application startup cleanup failed',
      );
    }
    process.exitCode = 1;
  }
}

void bootstrap();
