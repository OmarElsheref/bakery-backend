import type { RequestCompletion } from '../../common/interfaces/request-completion.interface.js';
import { ApplicationLoggerService } from './application-logger.service.js';

function createLogger() {
  const logger = {
    fatal: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn(),
    trace: vi.fn(),
  };
  const service = new ApplicationLoggerService(logger as never);
  return { logger, service };
}

function completion(
  overrides: Partial<RequestCompletion> = {},
): RequestCompletion {
  return {
    requestId: '123e4567-e89b-42d3-a456-426614174000',
    method: 'GET',
    path: '/api/v1/products/:id',
    statusCode: 200,
    durationMs: 12.5,
    outcome: 'completed',
    slow: false,
    stream: false,
    ...overrides,
  };
}

describe('ApplicationLoggerService', () => {
  it.each([
    [200, false, 'completed', 'info'],
    [302, false, 'completed', 'info'],
    [400, false, 'completed', 'warn'],
    [499, false, 'completed', 'warn'],
    [500, false, 'completed', 'error'],
    [200, true, 'completed', 'warn'],
    [200, false, 'aborted', 'warn'],
  ] as const)(
    'maps status %i, slow=%s, outcome=%s to %s severity',
    (statusCode, slow, outcome, expectedLevel) => {
      const { logger, service } = createLogger();

      service.logRequestCompletion(completion({ statusCode, slow, outcome }));

      expect(logger[expectedLevel]).toHaveBeenCalledOnce();
      const fields = logger[expectedLevel].mock.calls[0]?.[0] as Record<
        string,
        unknown
      >;
      expect(fields).toMatchObject({
        event:
          outcome === 'aborted'
            ? 'http.request.aborted'
            : 'http.request.completed',
        method: 'GET',
        path: '/api/v1/products/:id',
        statusCode,
        durationMs: 12.5,
        slow,
      });
    },
  );

  it('uses a separate event for completed long-lived streams', () => {
    const { logger, service } = createLogger();

    service.logRequestCompletion(completion({ stream: true, slow: false }));

    expect(logger.info.mock.calls[0]?.[0]).toMatchObject({
      event: 'http.stream.completed',
      stream: true,
    });
  });

  it('drops caller-supplied request IDs and redacts nested sensitive metadata', () => {
    const logger = {
      fatal: vi.fn(),
      error: vi.fn(),
      warn: vi.fn(),
      info: vi.fn(),
      debug: vi.fn(),
      trace: vi.fn(),
    };
    const service = new ApplicationLoggerService(logger as never);

    service.info(
      {
        event: 'test.safe.metadata',
        password: 'private-password',
        details: { refreshToken: 'private-token', count: 2 },
        requestId: 'spoofed-id',
      },
      'Static log message',
      'TestContext',
    );

    const [fields, message] = logger.info.mock.calls[0] as [
      Record<string, unknown>,
      string,
    ];
    expect(fields).toMatchObject({
      event: 'test.safe.metadata',
      context: 'TestContext',
      password: '[REDACTED]',
      details: { refreshToken: '[REDACTED]', count: 2 },
    });
    expect(fields.requestId).toBeUndefined();
    expect(message).toBe('Static log message');
    expect(JSON.stringify(fields)).not.toContain('private-password');
    expect(JSON.stringify(fields)).not.toContain('private-token');
  });

  it('rejects unstable events and empty or dynamic log messages', () => {
    const { service } = createLogger();

    expect(() =>
      service.info({ event: 'user supplied message' }, 'Static message'),
    ).toThrow('stable event name');
    expect(() => service.info({ event: 'test.event' }, '   ')).toThrow(
      'non-empty string',
    );
  });
});
