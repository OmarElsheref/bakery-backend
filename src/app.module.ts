import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createAppConfigModuleOptions } from './config/app.config.js';
import { GLOBAL_HTTP_PROVIDERS } from './common/http.providers.js';
import { RequestContextModule } from './common/request-context.module.js';
import { LoggingInfrastructureModule } from './infrastructure/logging/logging.module.js';

@Module({
  imports: [
    ConfigModule.forRoot(createAppConfigModuleOptions()),
    RequestContextModule,
    LoggingInfrastructureModule.register(),
  ],
  providers: GLOBAL_HTTP_PROVIDERS,
})
export class AppModule { }
