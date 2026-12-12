import type { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { Environment } from '../../src/common/enums/environment.enum.js';
import { GLOBAL_HTTP_PROVIDERS } from '../../src/common/http.providers.js';
import {
  installRequestContextMiddleware,
  RequestContextModule,
} from '../../src/common/request-context.module.js';
import { createAppConfiguration } from '../../src/config/app.config.js';
import { configureApi } from '../../src/config/configure-api.js';
import { validateEnvironment } from '../../src/config/env.validation.js';
import { createHelmetOptions } from '../../src/infrastructure/security/security.setup.js';
import { HealthController } from '../../src/infrastructure/health/health.controller.js';
import { HealthService } from '../../src/infrastructure/health/health.service.js';

describe('version-neutral health endpoints', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const healthService = {
      checkLiveness: vi.fn().mockResolvedValue({ status: 'ok' }),
      checkReadiness: vi.fn().mockResolvedValue({ status: 'error' }),
    };
    const testingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        ...GLOBAL_HTTP_PROVIDERS,
        { provide: HealthService, useValue: healthService },
      ],
      imports: [RequestContextModule],
    }).compile();
    app = testingModule.createNestApplication();
    const config = createAppConfiguration(
      validateEnvironment({ NODE_ENV: Environment.Test }),
    );
    app.use(helmet(createHelmetOptions(Environment.Test)));
    installRequestContextMiddleware(app);
    configureApi(app, config);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves liveness without a version and returns the minimal safe body', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health/live')
      .expect(200);

    expect(response.body).toEqual({ status: 'ok' });
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/u);
    expect(response.headers['cache-control']).toContain('no-store');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('returns HTTP 503 with the same minimal body when readiness fails', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health/ready')
      .expect(503);

    expect(response.body).toEqual({ status: 'error' });
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f-]{36}$/u);
    expect(response.headers['cache-control']).toContain('no-store');
  });

  it('does not create duplicate versioned health routes', async () => {
    await request(app.getHttpServer()).get('/api/v1/health/live').expect(404);
  });
});
