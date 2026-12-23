import { Module } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { databaseConfig } from '../config/database.config.js';
import { ApplicationLoggerService } from '../infrastructure/logging/application-logger.service.js';
import { createPrismaPgAdapter } from './prisma-adapter.factory.js';
import { PrismaService } from './prisma.service.js';
import { DATABASE_CLIENT_LIFECYCLE, PRISMA_PG_ADAPTER } from './database.tokens.js';
import { DatabaseConnectionLifecycleService } from './database-connection-lifecycle.service.js';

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
    {
      provide: DATABASE_CLIENT_LIFECYCLE,
      useExisting: PrismaService,
    },
    DatabaseConnectionLifecycleService,
  ],
  exports: [PrismaService],
})
export class DatabaseModule {}
