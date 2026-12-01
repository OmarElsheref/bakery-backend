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
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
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
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('applies the global prefix and default URI version', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/default-version')
      .expect(200, 'default-v1');
  });

  it('supports explicit controller-level version 1', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/products')
      .expect(200, 'products-v1');
  });

  it('supports explicit route-level version 2', async () => {
    await request(app.getHttpServer())
      .get('/api/v2/categories')
      .expect(200, 'categories-v2');
  });

  it('returns 404 for unsupported versions', async () => {
    await request(app.getHttpServer()).get('/api/v3/products').expect(404);
  });

  it('serves version-neutral routes without a version segment', async () => {
    await request(app.getHttpServer())
      .get('/api/status')
      .expect(200, 'available');
  });

  it('does not duplicate the API prefix or version segment', async () => {
    await request(app.getHttpServer()).get('/api/api/v1/products').expect(404);
    await request(app.getHttpServer()).get('/api/v1/v1/products').expect(404);
  });
});
