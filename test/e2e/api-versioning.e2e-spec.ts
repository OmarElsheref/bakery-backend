import {
  Controller,
  Get,
  Version,
  VERSION_NEUTRAL,
  type INestApplication,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { SUCCESS_MESSAGES } from '../../src/common/constants/success-messages.constant.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { validateEnvironment } from '../../src/config/env.validation.js';

@Controller('default-version')
class DefaultVersionController {
  @Get()
  getVersion(): string {
    return 'default-v1';
  }
}

@Controller({ path: 'products', version: '1' })
class VersionOneProductsController {
  @Get()
  list(): string {
    return 'products-v1';
  }
}

@Controller('categories')
class VersionTwoCategoriesController {
  @Get()
  @Version('2')
  list(): string {
    return 'categories-v2';
  }
}

@Controller('status')
class VersionNeutralStatusController {
  @Get()
  @Version(VERSION_NEUTRAL)
  getStatus(): string {
    return 'available';
  }
}

describe('URI API versioning', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const testingModule = await Test.createTestingModule({
      controllers: [
        DefaultVersionController,
        VersionOneProductsController,
        VersionTwoCategoriesController,
        VersionNeutralStatusController,
      ],
      providers: GLOBAL_HTTP_PROVIDERS,
      imports: [RequestContextModule],
    }).compile();

    app = testingModule.createNestApplication();
    const configuration = createAppConfiguration(
      validateEnvironment({
        NODE_ENV: Environment.Test,
        APP_NAME: 'Versioning Test',
        APP_HOST: '127.0.0.1',
        APP_PORT: '3000',
        API_PREFIX: 'api',
        API_VERSION: '1',
      }),
    );
    configureApi(app, configuration);
    installRequestContextMiddleware(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('applies the global prefix and default URI version', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/default-version')
      .expect(200);
    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
      message: SUCCESS_MESSAGES.DEFAULT,
      data: 'default-v1',
      meta: { path: '/api/v1/default-version' },
    });
  });

  it('supports explicit controller-level version 1', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/products')
      .expect(200);
    expect(response.body.data).toBe('products-v1');
    expect(response.body.statusCode).toBe(200);
  });

  it('supports explicit route-level version 2', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v2/categories')
      .expect(200);
    expect(response.body.data).toBe('categories-v2');
    expect(response.body.meta.path).toBe('/api/v2/categories');
  });

  it('returns 404 for unsupported versions', async () => {
    await request(app.getHttpServer()).get('/api/v3/products').expect(404);
  });

  it('serves version-neutral routes without a version segment', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/status')
      .expect(200);
    expect(response.body.data).toBe('available');
    expect(response.body.meta.path).toBe('/api/status');
  });

  it('does not duplicate the API prefix or version segment', async () => {
    await request(app.getHttpServer()).get('/api/api/v1/products').expect(404);
    await request(app.getHttpServer()).get('/api/v1/v1/products').expect(404);
  });
});
