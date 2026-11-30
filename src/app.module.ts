import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { createAppConfigModuleOptions } from './config/app.config.js';

@Module({
  imports: [ConfigModule.forRoot(createAppConfigModuleOptions())],
})
export class AppModule { }
