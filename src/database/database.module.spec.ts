import { ConfigModule, registerAs } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { Environment } from '../common/enums/environment.enum.js';
import type { DatabaseConfiguration } from '../config/configuration.interface.js';
import { DatabaseModule } from './database.module.js';
import { PrismaService } from './prisma.service.js';

const FIRST_CONSUMER = Symbol('FIRST_CONSUMER');
const SECOND_CONSUMER = Symbol('SECOND_CONSUMER');

function createDatabaseConfiguration(): DatabaseConfiguration {
  return {
    environment: Environment.Test,
    connectionString: 'postgresql://app:secret@localhost:5432/bakery_dev',
    migrationConnectionString: undefined,
    testConnectionString: 'postgresql://test:secret@localhost:5433/bakery_test',
    shadowConnectionString: undefined,
    applicationName: 'bakery-backend-test',
    pool: {
      max: 10,
      min: 0,
      connectionTimeoutMillis: 5_000,
      idleTimeoutMillis: 30_000,
      statementTimeoutMillis: 30_000,
    },
    ssl: { mode: 'disable', caPath: undefined },
    lifecycle: {
      connectMaxAttempts: 5,
      connectRetryInitialDelayMs: 1_000,
      connectRetryMaxDelayMs: 8_000,
      connectStartupTimeoutMs: 45_000,
    },
  };
}

describe('DatabaseModule', () => {
  it('exports one singleton PrismaService instance for multiple consumers', async () => {
    const configuration = createDatabaseConfiguration();
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          skipProcessEnv: true,
          load: [registerAs('database', () => configuration)],
        }),
        DatabaseModule,
      ],
      providers: [
        {
          provide: FIRST_CONSUMER,
          inject: [PrismaService],
          useFactory: (prisma: PrismaService) => prisma,
        },
        {
          provide: SECOND_CONSUMER,
          inject: [PrismaService],
          useFactory: (prisma: PrismaService) => prisma,
        },
      ],
    }).compile();

    const prisma = moduleRef.get(PrismaService);
    expect(typeof prisma.$disconnect).toBe('function');
    expect(moduleRef.get(FIRST_CONSUMER)).toBe(prisma);
    expect(moduleRef.get(SECOND_CONSUMER)).toBe(prisma);

    await expect(moduleRef.close()).resolves.toBeUndefined();
  });
});
