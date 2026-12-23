import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createAppConfigModuleOptions } from './config/app.config.js';
import { GLOBAL_HTTP_PROVIDERS } from './common/http.providers.js';
import { RequestContextModule } from './common/request-context.module.js';
import { LoggingInfrastructureModule } from './infrastructure/logging/logging.module.js';
import { SecurityInfrastructureModule } from './infrastructure/security/security.module.js';
import { HealthInfrastructureModule } from './infrastructure/health/health.module.js';
import { LifecycleInfrastructureModule } from './infrastructure/lifecycle/lifecycle.module.js';
import { Environment } from './common/enums/environment.enum.js';
import { DatabaseModule } from './database/database.module.js';

const databaseRequiredImports =
  process.env.NODE_ENV === Environment.Production ? [DatabaseModule] : [];

@Module({
  imports: [
    ConfigModule.forRoot(createAppConfigModuleOptions()),
    RequestContextModule,
    LoggingInfrastructureModule.register(),
    SecurityInfrastructureModule.register(),
    LifecycleInfrastructureModule,
    HealthInfrastructureModule.register(),
    ...databaseRequiredImports,
  ],
  providers: GLOBAL_HTTP_PROVIDERS,
})
export class AppModule { }
