import { Module } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { databaseConfig } from '../config/database.config.js';
import { ApplicationLoggerService } from '../infrastructure/logging/application-logger.service.js';
import { PRISMA_PG_ADAPTER } from './database.tokens.js';
import { createPrismaPgAdapter } from './prisma-adapter.factory.js';
import { PrismaService } from './prisma.service.js';

@Module({
  providers: [
    {
      provide: PRISMA_PG_ADAPTER,
      inject: [
        databaseConfig.KEY,
        { token: ApplicationLoggerService, optional: true },
      ],
      useFactory: (
        configuration: ConfigType<typeof databaseConfig>,
        logger?: ApplicationLoggerService,
      ) => createPrismaPgAdapter(configuration, logger),
    },
    PrismaService,
  ],
  exports: [PrismaService],
})
export class DatabaseModule {}
