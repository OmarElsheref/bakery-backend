import { Inject, Injectable } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import type { PrismaPg } from '@prisma/adapter-pg';
import { PRISMA_PG_ADAPTER } from './database.tokens.js';

@Injectable()
export class PrismaService extends PrismaClient {
  constructor(@Inject(PRISMA_PG_ADAPTER) adapter: PrismaPg) {
    super({ adapter });
  }

  async connectAndVerify(): Promise<void> {
    await this.$connect();
    await this.$queryRaw`SELECT 1`;
  }

  async disconnect(): Promise<void> {
    await this.$disconnect();
  }
}
