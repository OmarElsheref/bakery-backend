import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  ApiProperty,
  ApiTags,
} from '@nestjs/swagger';
import helmet from 'helmet';
import request from 'supertest';
import type { INestApplication } from '@nestjs/common';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import { ApiCommonErrors } from '../../src/common/decorators/swagger/api-standard-error-response.decorator.js';
import { ApiPaginatedResponse } from '../../src/common/decorators/swagger/api-paginated-response.decorator.js';
import { ApiSuccessResponse } from '../../src/common/decorators/swagger/api-success-response.decorator.js';
import { PaginationQueryDto } from '../../src/common/dto/pagination-query.dto.js';
import { createPaginatedResult } from '../../src/common/utils/pagination.util.js';
import { SUCCESS_MESSAGES } from '../../src/common/constants/success-messages.constant.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { createSwaggerConfiguration } from '../../src/config/swagger.config.js';
import { validateEnvironment } from '../../src/config/env.validation.js';
import { createHelmetOptions } from '../../src/infrastructure/security/security.setup.js';
import { HealthController } from '../../src/infrastructure/health/health.controller.js';
import { HealthService } from '../../src/infrastructure/health/health.service.js';
import {
  getSwaggerRouteUrls,
  setupSwagger,
} from '../../src/infrastructure/swagger/swagger.setup.js';

class TestProductDto {
  @ApiProperty({ format: 'uuid', example: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801' })
  id!: string;

  @ApiProperty({ minLength: 1, maxLength: 120, example: 'Chocolate cake' })
  name!: string;
}

@ApiTags('Test Only')
@Controller({ path: 'test-products', version: '1' })
class TestProductsController {
  @Get('one')
  @ApiSuccessResponse(TestProductDto)
  @ApiCommonErrors([404, 429])
  getOne(): TestProductDto {
    return {
      id: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801',
      name: 'Chocolate cake',
    };
  }

  @Get()
  @ApiPaginatedResponse(TestProductDto)
  list(@Query() query: PaginationQueryDto) {
    return createPaginatedResult(
      [{ id: '6b8e7c0f-3f54-4e27-a013-b40d0d82d801', name: 'Chocolate cake' }],
      { page: query.page, limit: query.limit, totalItems: 1 },
    );
  }

  @Get('summary')
  @ApiSuccessResponse({
    type: 'object',
    required: ['count'],
    properties: { count: { type: 'integer', minimum: 0, example: 1 } },
  })
  summary(): { count: number } {
    return { count: 1 };
  }

  @Get('ids')
  @ApiSuccessResponse({ type: 'string', format: 'uuid' }, { isArray: true })
  ids(): string[] {
    return [];
  }

  @Post('create')
  @ApiSuccessResponse(TestProductDto, { statusCode: 201 })
  create(@Body() body: TestProductDto): TestProductDto {
    return body;
  }

  @Post('maybe')
  @HttpCode(HttpStatus.CREATED)
  @ApiSuccessResponse(TestProductDto, { statusCode: 201, nullable: true })
  createMaybe(): TestProductDto | null {
    return null;
  }
}

describe('Swagger and OpenAPI infrastructure', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createSwaggerTestApp(true);
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves the UI and OpenAPI JSON at the API-prefix paths with local assets', async () => {
    const urls = getSwaggerRouteUrls(
      { apiPrefix: 'api' },
      { path: 'docs' },
    );
    expect(urls).toEqual({ ui: '/api/docs', json: '/api/docs-json' });

    const ui = await request(app.getHttpServer()).get(urls.ui).expect(200);
    expect(ui.text).toContain('swagger-ui');
    expect(ui.text).not.toContain('validator.swagger.io');
    expect(ui.headers['x-request-id']).toBeTruthy();
    expect(ui.headers['content-security-policy']).toContain("script-src 'self' 'unsafe-inline'");
    expect(ui.headers['content-security-policy']).not.toContain('unsafe-eval');

    const initializer = await request(app.getHttpServer())
      .get('/api/docs/swagger-ui-init.js')
      .expect(200);
    expect(initializer.text).toContain('/api/docs-json');
    await request(app.getHttpServer())
      .get('/api/docs/swagger-ui.css')
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/docs/swagger-ui-bundle.js')
      .expect(200);

    const json = await request(app.getHttpServer()).get(urls.json).expect(200);
    expect(json.headers['x-request-id']).toBeTruthy();
    expect(json.headers['content-type']).toContain('application/json');
    expect(json.headers['content-security-policy']).toContain("script-src 'self'");
    expect(json.headers['content-security-policy']).not.toContain("script-src 'self' 'unsafe-inline'");
    const ordinary = await request(app.getHttpServer())
      .get('/api/v1/test-products/one')
      .expect(200);
    expect(json.headers['content-security-policy']).toBe(
      ordinary.headers['content-security-policy'],
    );
    expect(json.body.openapi).toMatch(/^3\./u);
    expect(json.body.paths).toHaveProperty('/api/v1/test-products/one');
    expect(json.body.paths).toHaveProperty('/api/v1/test-products');
    expect(json.body.paths).not.toHaveProperty('/api/api/v1/test-products');
  });

  it('documents response wrappers, bilingual messages, pagination, errors, and headers', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const one = body.paths['/api/v1/test-products/one'].get;
    const paginated = body.paths['/api/v1/test-products'].get;
    const success = one.responses['200'];
    const notFound = one.responses['404'];

    expect(one.operationId).toBe('test_products_get_one_v1');
    expect(success.headers['X-Request-ID']).toBeDefined();
    expect(success.content['application/json'].schema.properties.data.allOf[0].$ref).toBe(
      '#/components/schemas/TestProductDto',
    );
    expect(notFound.content['application/json'].schema.properties.errorCode.enum).toEqual(['NOT_FOUND']);
    expect(notFound.headers['X-Request-ID']).toBeDefined();
    expect(one.responses['429'].headers['Retry-After']).toBeDefined();
    expect(paginated.parameters).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: 'page', schema: expect.objectContaining({ default: 1, minimum: 1, maximum: 1_000_000 }) }),
        expect.objectContaining({ name: 'limit', schema: expect.objectContaining({ default: 10, minimum: 1, maximum: 100 }) }),
      ]),
    );
    expect(paginated.responses['200'].content['application/json'].schema.properties.data).toMatchObject({
      type: 'array',
      items: { $ref: '#/components/schemas/TestProductDto' },
    });
    expect(paginated.responses['200'].content['application/json'].schema.properties.meta.$ref).toBe(
      '#/components/schemas/PaginatedResponseMetaDto',
    );
    expect(body.paths['/api/v1/test-products/summary'].get.responses['200']
      .content['application/json'].schema.properties.data.properties.count.type).toBe('integer');
    expect(body.paths['/api/v1/test-products/ids'].get.responses['200']
      .content['application/json'].schema.properties.data).toMatchObject({
      type: 'array',
      items: { type: 'string', format: 'uuid' },
    });
    expect(body.paths['/api/v1/test-products/maybe'].post.responses['201']
      .content['application/json'].schema.properties.data.nullable).toBe(true);
    expect(body.components.schemas.LocalizedMessageDto.required).toEqual(
      expect.arrayContaining(['en', 'ar']),
    );
    expect(body.components.schemas.BaseResponseMetaDto.properties).not.toHaveProperty('pagination');
    expect(body.components.schemas.ResponseMetaDto.properties).toHaveProperty('pagination');
    expect(body.components.schemas.PaginationMetaDto.properties).toHaveProperty('nextPage');
    expect(body.components.schemas.PaginationMetaDto.properties).toHaveProperty('previousPage');
    expect(body.components.securitySchemes).toBeUndefined();
    expect(body.paths).not.toHaveProperty('/api/v1/products');
    expect(body.paths).toHaveProperty('/api/health/live');
    expect(body.paths).toHaveProperty('/api/health/ready');
    expect(body.paths).not.toHaveProperty('/api/v1/health/live');
    expect(body.paths['/api/health/live'].get.responses['200'].headers).toHaveProperty('X-Request-ID');
    expect(body.paths['/api/health/ready'].get.responses['503'].headers).toHaveProperty('Cache-Control');
  });

  it('has valid local schema references and unique operation identifiers', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);
    const operationIds: string[] = [];
    for (const pathItem of Object.values(body.paths) as Record<string, unknown>[]) {
      for (const operation of Object.values(pathItem)) {
        visitOpenApiValues(operation, (value) => {
          if (typeof value.operationId === 'string') {
            operationIds.push(value.operationId);
          }
          if (
            typeof value.$ref === 'string' &&
            value.$ref.startsWith('#/components/schemas/')
          ) {
            const schemaName = value.$ref.slice('#/components/schemas/'.length);
            expect(body.components.schemas[schemaName]).toBeDefined();
          }
        });
      }
    }
    expect(new Set(operationIds).size).toBe(operationIds.length);
  });

  it('keeps the runtime success wrapper and Helmet protections on ordinary API routes', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/test-products/one')
      .expect(200);

    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
      message: SUCCESS_MESSAGES.DEFAULT,
      data: { name: 'Chocolate cake' },
      meta: { path: '/api/v1/test-products/one' },
    });
    expect(response.headers['x-request-id']).toBe(response.body.meta.requestId);
    expect(response.headers['content-security-policy']).toContain("script-src 'self'");
    expect(response.headers['content-security-policy']).not.toContain("script-src 'self' 'unsafe-inline'");
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('does not register YAML or alternate docs routes', async () => {
    await request(app.getHttpServer()).get('/api/docs-yaml').expect(404);
    await request(app.getHttpServer()).get('/api/docs/swagger-ui-init.js.map').expect(404);
    await request(app.getHttpServer()).get('/api/v1/docs-json').expect(404);
  });

  it('registers no Swagger routes when documentation is disabled', async () => {
    const disabledApp = await createSwaggerTestApp(false);
    try {
      await request(disabledApp.getHttpServer()).get('/api/docs').expect(404);
      await request(disabledApp.getHttpServer()).get('/api/docs-json').expect(404);
      await request(disabledApp.getHttpServer()).get('/api/docs-yaml').expect(404);
    } finally {
      await disabledApp.close();
    }
  });
});

async function createSwaggerTestApp(enabled: boolean): Promise<INestApplication> {
  const testingModule = await Test.createTestingModule({
    providers: [
      ...GLOBAL_HTTP_PROVIDERS,
      {
        provide: HealthService,
        useValue: {
          checkLiveness: vi.fn().mockResolvedValue({ status: 'ok' }),
          checkReadiness: vi.fn().mockResolvedValue({ status: 'ok' }),
        },
      },
    ],
    controllers: [TestProductsController, HealthController],
    imports: [RequestContextModule],
  }).compile();
  const app = testingModule.createNestApplication();
  const environment = validateEnvironment({
    NODE_ENV: Environment.Test,
    APP_NAME: 'Swagger E2E',
    APP_HOST: '127.0.0.1',
    APP_PORT: '3000',
    API_PREFIX: 'api',
    API_VERSION: '1',
  });
  const appConfiguration = createAppConfiguration(environment);
  const swaggerConfiguration = {
    ...createSwaggerConfiguration(environment),
    enabled,
  };

  app.use(helmet(createHelmetOptions(Environment.Test)));
  installRequestContextMiddleware(app);
  configureApi(app, appConfiguration);
  setupSwagger(app, appConfiguration, swaggerConfiguration);
  await app.init();
  return app;
}

function visitOpenApiValues(
  value: unknown,
  visit: (record: Record<string, unknown>) => void,
): void {
  if (Array.isArray(value)) {
    for (const entry of value) {
      visitOpenApiValues(entry, visit);
    }
    return;
  }
  if (typeof value !== 'object' || value === null) {
    return;
  }
  const record = value as Record<string, unknown>;
  visit(record);
  for (const nested of Object.values(record)) {
    visitOpenApiValues(nested, visit);
  }
}
