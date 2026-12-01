import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createAppConfigModuleOptions } from './config/app.config.js';
import { GLOBAL_HTTP_PROVIDERS } from './common/http.providers.js';

@Module({
  imports: [ConfigModule.forRoot(createAppConfigModuleOptions())],
  providers: GLOBAL_HTTP_PROVIDERS,
})
export class AppModule { }
