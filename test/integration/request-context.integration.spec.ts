import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { EventEmitter } from 'node:events';
import type { Request, Response } from 'express';
import { RequestContextMiddleware } from '../../src/common/middleware/request-context.middleware.js';
import { RequestContextModule } from '../../src/common/request-context.module.js';
import { RequestContextService } from '../../src/common/services/request-context.service.js';
import { getRequestIdFromRequest } from '../../src/common/utils/request-id.util.js';

@Injectable()
class RequestContextIntegrationProbe {
  constructor(readonly requestContext: RequestContextService) {}
}

@Module({
  imports: [RequestContextModule],
  providers: [RequestContextMiddleware, RequestContextIntegrationProbe],
})
class RequestContextIntegrationModule {}

class ResponseProbe extends EventEmitter {
  statusCode = 200;
  writableFinished = false;
  readonly headers = new Map<string, string>();

  setHeader(name: string, value: string): this {
    this.headers.set(name.toLowerCase(), value);
    return this;
  }

  getHeader(name: string): string | undefined {
    return this.headers.get(name.toLowerCase());
  }
}

describe('request context module integration', () => {
  it('resolves the middleware and propagates the server ID through Nest DI and async work', async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [RequestContextIntegrationModule],
    }).compile();
    const middleware = moduleRef.get(RequestContextMiddleware);
    const probe = moduleRef.get(RequestContextIntegrationProbe);
    const response = new ResponseProbe();
    const request = {
      method: 'GET',
      originalUrl: '/api/v1/products?token=private',
      url: '/api/v1/products?token=private',
      headers: {},
    } as unknown as Request;
    let observedRequestId: string | undefined;
    let observedPath: string | undefined;

    middleware.use(request, response as unknown as Response, () => {
      observedRequestId = probe.requestContext.getRequestId();
      observedPath = probe.requestContext.getContext()?.path;
    });

    const serverId = getRequestIdFromRequest(request);
    expect(serverId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    expect(observedRequestId).toBe(serverId);
    expect(response.getHeader('X-Request-ID')).toBe(serverId);
    expect(observedPath).toBe('/api/v1/products');
    expect(probe.requestContext.getRequestId()).toBeUndefined();

    await moduleRef.close();
  });
});
