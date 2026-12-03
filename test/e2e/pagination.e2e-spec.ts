import { Controller, Get, Query, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { PaginationQueryDto } from '../../src/common/dto/pagination-query.dto.js';
import {
  createPaginatedResult,
  getPaginationParams,
} from '../../src/common/utils/pagination.util.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { validateEnvironment } from '../../src/config/env.validation.js';

@Controller('pagination-test')
class PaginationTestController {
  @Get()
  list(@Query() query: PaginationQueryDto) {
    const { skip, take } = getPaginationParams(query);
    const totalItems = 95;
    const availableCount = Math.max(0, totalItems - skip);
    const count = Math.min(take, availableCount);
    const items = Array.from({ length: count }, (_, index) => ({
      id: skip + index + 1,
    }));

    return createPaginatedResult(items, {
      page: query.page,
      limit: query.limit,
      totalItems,
    });
  }

  @Get('empty')
  empty(@Query() query: PaginationQueryDto) {
    return createPaginatedResult([], {
      page: query.page,
      limit: query.limit,
      totalItems: 0,
    });
  }

  @Get('out-of-range')
  outOfRange(@Query() query: PaginationQueryDto) {
    return createPaginatedResult([], {
      page: query.page,
      limit: query.limit,
      totalItems: 95,
    });
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function expectNonEmptyText(value: unknown): void {
  if (typeof value !== 'string') {
    throw new Error('Expected a non-empty localized message string.');
  }
  expect(value.trim().length).toBeGreaterThan(0);
}

function assertBilingualValidationError(response: {
  status: number;
  body: unknown;
}): void {
  expect(response.status).toBe(400);
  if (!isRecord(response.body)) {
    throw new Error('Expected a standardized error response.');
  }
  expect(response.body.success).toBe(false);
  expect(response.body.statusCode).toBe(response.status);
  if (!isRecord(response.body.message)) {
    throw new Error('Expected a bilingual error message.');
  }
  expectNonEmptyText(response.body.message.en);
  expectNonEmptyText(response.body.message.ar);
}

describe('Reusable offset pagination (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [PaginationTestController],
      providers: GLOBAL_HTTP_PROVIDERS,
      imports: [RequestContextModule],
    }).compile();

    app = testingModule.createNestApplication();
    configureApi(
      app,
      createAppConfiguration(
        validateEnvironment({
          NODE_ENV: Environment.Test,
          APP_NAME: 'Pagination Test',
          APP_HOST: '127.0.0.1',
          APP_PORT: '3000',
          API_PREFIX: 'api',
          API_VERSION: '1',
        }),
      ),
    );
    installRequestContextMiddleware(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('defaults to page 1 and limit 10 and returns explicit pagination metadata', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/pagination-test')
      .expect(200);

    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
      data: Array.from({ length: 10 }, (_, index) => ({ id: index + 1 })),
      meta: {
        path: '/api/v1/pagination-test',
        pagination: {
          page: 1,
          limit: 10,
          totalItems: 95,
          totalPages: 10,
          hasNextPage: true,
          hasPreviousPage: false,
          nextPage: 2,
          previousPage: null,
        },
      },
    });
    expect(response.body.meta.pagination).not.toHaveProperty('items');
  });

  it('supports custom page and limit query parameters', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/pagination-test?page=2&limit=5')
      .expect(200);

    expect(response.body.data).toEqual(
      Array.from({ length: 5 }, (_, index) => ({ id: index + 6 })),
    );
    expect(response.body.meta.pagination).toMatchObject({
      page: 2,
      limit: 5,
      totalItems: 95,
      totalPages: 19,
      hasNextPage: true,
      hasPreviousPage: true,
      nextPage: 3,
      previousPage: 1,
    });
  });

  it('returns HTTP 200 and no pagination items for an empty collection', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/pagination-test/empty')
      .expect(200);

    expect(response.body.data).toEqual([]);
    expect(response.body.meta.pagination).toEqual({
      page: 1,
      limit: 10,
      totalItems: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      nextPage: null,
      previousPage: null,
    });
  });

  it('returns HTTP 200 with an empty array for a requested page beyond results', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/pagination-test/out-of-range?page=15&limit=10')
      .expect(200);

    expect(response.body.data).toEqual([]);
    expect(response.body.meta.pagination).toMatchObject({
      page: 15,
      limit: 10,
      totalItems: 95,
      totalPages: 10,
      hasNextPage: false,
      hasPreviousPage: true,
      nextPage: null,
      previousPage: 10,
    });
  });

  it.each([
    '?page=0',
    '?page=-1',
    '?page=1.5',
    '?page=',
    '?page=%20%20',
    '?page=abc',
    '?page=1e2',
    '?page=0x10',
    '?page=9007199254740993',
    '?page=1000001',
    '?limit=0',
    '?limit=101',
    '?limit=Infinity',
    '?page=1&page=2',
    '?offset=10',
  ])(
    'returns the existing bilingual validation error for %s',
    async (query) => {
      const response = await request(app.getHttpServer())
        .get(`/api/v1/pagination-test${query}`)
        .expect(400);
      assertBilingualValidationError(response);
    },
  );
});
