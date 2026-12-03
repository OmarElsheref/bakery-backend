import { EventEmitter } from 'node:events';
import type { Request, Response } from 'express';
import { Environment } from '../../common/enums/environment.enum.js';
import { RequestContextService } from '../services/request-context.service.js';
import type {
  RequestCompletion,
  RequestCompletionLogger,
} from '../interfaces/request-completion.interface.js';
import type { MonotonicClock } from '../tokens/request-context.tokens.js';
import { getRequestIdFromRequest } from '../utils/request-id.util.js';
import { RequestContextMiddleware } from './request-context.middleware.js';

class FakeResponse extends EventEmitter {
  statusCode = 200;
  writableFinished = false;
  private readonly headers = new Map<string, string>();

  setHeader(name: string, value: string): this {
    this.headers.set(name.toLowerCase(), value);
    return this;
  }

  getHeader(name: string): string | undefined {
    return this.headers.get(name.toLowerCase());
  }
}

function createRequest(overrides: Record<string, unknown> = {}): Request {
  return {
    method: 'GET',
    originalUrl: '/api/v1/products?access_token=secret',
    url: '/api/v1/products?access_token=secret',
    headers: {},
    ...overrides,
  } as unknown as Request;
}

function createMiddleware(options?: {
  loggingEnabled?: boolean;
  threshold?: number;
  clock?: MonotonicClock;
  logger?: RequestCompletionLogger;
  service?: RequestContextService;
}): {
  middleware: RequestContextMiddleware;
  service: RequestContextService;
  response: FakeResponse;
  request: Request;
  completions: RequestCompletion[];
  next: ReturnType<typeof vi.fn>;
} {
  const service = options?.service ?? new RequestContextService();
  const response = new FakeResponse();
  const request = createRequest();
  const completions: RequestCompletion[] = [];
  const logger = options?.logger ?? {
    logRequestCompletion: (completion: RequestCompletion) =>
      completions.push(completion),
  };
  const clock = options?.clock ?? { now: () => 0 };
  const middleware = new RequestContextMiddleware(
    service,
    logger,
    {
      appName: 'Test Bakery',
      environment: Environment.Test,
      level: 'silent',
      pretty: false,
      httpRequests: options?.loggingEnabled ?? true,
      slowRequestThresholdMs: options?.threshold ?? 100,
    },
    clock,
  );
  const next = vi.fn();

  return { middleware, service, response, request, completions, next };
}

describe('RequestContextMiddleware', () => {
  it('assigns a server UUID, response header, and async-local context', () => {
    const { middleware, service, response, request, next } = createMiddleware();

    middleware.use(request, response as unknown as Response, next);

    const requestId = getRequestIdFromRequest(request);
    expect(requestId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu,
    );
    expect(response.getHeader('x-request-id')).toBe(requestId);
    expect(next).toHaveBeenCalledOnce();
    expect(service.getRequestId()).toBeUndefined();
  });

  it('logs one completion with a monotonic duration and marks threshold equality as slow', () => {
    let now = 10;
    const clock: MonotonicClock = { now: () => now };
    const { middleware, response, request, completions, next } =
      createMiddleware({ clock, threshold: 20 });

    middleware.use(request, response as unknown as Response, next);
    now = 30;
    response.writableFinished = true;
    response.emit('finish');
    response.emit('close');

    expect(completions).toHaveLength(1);
    expect(completions[0]).toMatchObject({
      requestId: response.getHeader('x-request-id'),
      method: 'GET',
      path: '/api/v1/products',
      statusCode: 200,
      durationMs: 20,
      outcome: 'completed',
      slow: true,
      stream: false,
    });
  });

  it('records aborted connections once and clamps invalid negative durations', () => {
    let now = 50;
    const clock: MonotonicClock = { now: () => now };
    const { middleware, response, request, completions, next } =
      createMiddleware({ clock });

    middleware.use(request, response as unknown as Response, next);
    now = 49;
    response.emit('close');
    response.emit('finish');

    expect(completions).toHaveLength(1);
    expect(completions[0]).toMatchObject({
      durationMs: 0,
      outcome: 'aborted',
      slow: false,
    });
  });

  it('does not classify long-lived event streams as slow requests', () => {
    let now = 0;
    const clock: MonotonicClock = { now: () => now };
    const { middleware, response, request, completions, next } =
      createMiddleware({ clock, threshold: 10 });
    Object.assign(request, {
      headers: { accept: 'text/event-stream' },
    });

    middleware.use(request, response as unknown as Response, next);
    now = 50_000;
    response.setHeader('content-type', 'text/event-stream');
    response.writableFinished = true;
    response.emit('finish');

    expect(completions[0]).toMatchObject({ stream: true, slow: false });
  });

  it('keeps request context and IDs active when HTTP completion logging is disabled', () => {
    const service = new RequestContextService();
    let requestIdInHandler: string | undefined;
    const { middleware, response, request, completions, next } =
      createMiddleware({
        loggingEnabled: false,
        service,
      });
    next.mockImplementation(() => {
      requestIdInHandler = service.getRequestId();
    });

    middleware.use(request, response as unknown as Response, next);
    response.writableFinished = true;
    response.emit('finish');

    expect(requestIdInHandler).toBe(response.getHeader('x-request-id'));
    expect(completions).toHaveLength(0);
    expect(response.listenerCount('finish')).toBe(0);
  });
});
