import { Environment } from '../common/enums/environment.enum.js';
import { ApplicationLoggerService } from '../infrastructure/logging/application-logger.service.js';
import type { DatabaseConfiguration } from '../config/configuration.interface.js';
import type { DatabaseClientLifecycle } from './database-client-lifecycle.interface.js';
import { DatabaseConnectionLifecycleService } from './database-connection-lifecycle.service.js';

describe('DatabaseConnectionLifecycleService', () => {
  it('shares one in-flight initialization and keeps successful initialization idempotent', async () => {
    let finishConnect: (() => void) | undefined;
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            finishConnect = resolve;
          }),
      ),
      disconnect: vi.fn(async () => undefined),
    };
    const service = createService(client).service;

    const first = service.initialize();
    const second = service.initialize();
    expect(second).toBe(first);
    expect(client.connectAndVerify).toHaveBeenCalledTimes(1);

    finishConnect?.();
    await expect(first).resolves.toBeUndefined();
    await expect(service.initialize()).resolves.toBeUndefined();
    expect(client.connectAndVerify).toHaveBeenCalledTimes(1);
    expect(service.state).toBe('connected');
  });

  it('cleans up after a partial initialization failure without retrying permanent errors', async () => {
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(async () => {
        throw { code: 'P1000', message: 'postgresql://private-secret' };
      }),
      disconnect: vi.fn(async () => undefined),
    };
    const { service, logger } = createService(client, { connectMaxAttempts: 5 });

    await expect(service.initialize()).rejects.toMatchObject({
      kind: 'non_retryable',
      category: 'authentication',
      attempts: 1,
    });
    expect(client.connectAndVerify).toHaveBeenCalledTimes(1);
    expect(client.disconnect).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'database.connection.failed',
        category: 'authentication',
      }),
      expect.any(String),
      'Database',
    );
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain('private-secret');
  });

  it('logs retry schedule metadata without logging raw driver details', async () => {
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi
        .fn<() => Promise<void>>()
        .mockRejectedValueOnce({
          code: 'ECONNREFUSED',
          message: 'postgresql://user:private-secret@localhost/db',
        })
        .mockResolvedValueOnce(undefined),
      disconnect: vi.fn(async () => undefined),
    };
    const { service, logger } = createService(client, {
      connectMaxAttempts: 2,
      connectRetryInitialDelayMs: 1,
      connectRetryMaxDelayMs: 1,
    });

    await expect(service.initialize()).resolves.toBeUndefined();

    expect(client.connectAndVerify).toHaveBeenCalledTimes(2);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'database.connection.retry_scheduled',
        attempt: 1,
        nextAttempt: 2,
        maxAttempts: 2,
        retryDelayMs: 1,
        category: 'network_unavailable',
      }),
      expect.any(String),
      'Database',
    );
    expect(JSON.stringify(logger.warn.mock.calls)).not.toContain('private-secret');
  });

  it('disconnects once when shutdown occurs before initialization', async () => {
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(async () => undefined),
      disconnect: vi.fn(async () => undefined),
    };
    const service = createService(client).service;

    service.onModuleDestroy();
    const firstShutdown = service.shutdownAfterDrain();
    const secondShutdown = service.shutdownAfterDrain();
    expect(secondShutdown).toBe(firstShutdown);
    await expect(firstShutdown).resolves.toBeUndefined();
    expect(client.connectAndVerify).not.toHaveBeenCalled();
    expect(client.disconnect).toHaveBeenCalledTimes(1);
    await expect(service.initialize()).rejects.toMatchObject({ kind: 'cancelled' });
  });

  it('cancels a pending retry and does not begin another connection attempt', async () => {
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(async () => {
        throw { code: 'ECONNREFUSED' };
      }),
      disconnect: vi.fn(async () => undefined),
    };
    const service = createService(client, {
      connectMaxAttempts: 4,
      connectRetryInitialDelayMs: 200,
      connectRetryMaxDelayMs: 200,
    }).service;

    const initialization = service.initialize();
    service.onModuleDestroy();
    await expect(initialization).rejects.toMatchObject({ kind: 'cancelled' });
    await expect(service.shutdownAfterDrain()).resolves.toBeUndefined();
    expect(client.connectAndVerify).toHaveBeenCalledTimes(1);
    expect(client.disconnect).toHaveBeenCalledTimes(1);
  });

  it('waits for an active initialization to settle before disconnecting', async () => {
    let finishConnect: (() => void) | undefined;
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(
        () =>
          new Promise<void>((resolve) => {
            finishConnect = resolve;
          }),
      ),
      disconnect: vi.fn(async () => undefined),
    };
    const service = createService(client).service;

    const initialization = service.initialize();
    service.onModuleDestroy();
    const shutdown = service.shutdownAfterDrain();
    expect(client.disconnect).not.toHaveBeenCalled();

    finishConnect?.();
    await expect(initialization).rejects.toMatchObject({ kind: 'cancelled' });
    await expect(shutdown).resolves.toBeUndefined();
    expect(client.disconnect).toHaveBeenCalledTimes(1);
  });

  it('continues shutdown when a database disconnect fails and memoizes the failed cleanup', async () => {
    const client: DatabaseClientLifecycle = {
      connectAndVerify: vi.fn(async () => undefined),
      disconnect: vi.fn(async () => {
        throw new Error('socket details must not be logged');
      }),
    };
    const { service, logger } = createService(client);

    await expect(service.shutdownAfterDrain()).rejects.toThrow(
      'Database shutdown failed because resources could not be fully released.',
    );
    await expect(service.shutdownAfterDrain()).rejects.toThrow(
      'Database shutdown failed because resources could not be fully released.',
    );
    expect(client.disconnect).toHaveBeenCalledTimes(1);
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'database.shutdown.failed' }),
      expect.any(String),
      'Database',
    );
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain('socket details');
    expect(service.state).toBe('closed');
  });
});

function createService(
  client: DatabaseClientLifecycle,
  lifecycleOverrides: Partial<DatabaseConfiguration['lifecycle']> = {},
): {
  service: DatabaseConnectionLifecycleService;
  logger: {
    info: ReturnType<typeof vi.fn>;
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };
} {
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const configuration: DatabaseConfiguration = {
    environment: Environment.Test,
    connectionString: undefined,
    migrationConnectionString: undefined,
    testConnectionString: 'postgresql://test:secret@localhost:5433/bakery_test',
    shadowConnectionString: undefined,
    applicationName: 'bakery-test',
    pool: {
      max: 10,
      min: 0,
      connectionTimeoutMillis: 20,
      idleTimeoutMillis: 30_000,
      statementTimeoutMillis: 30_000,
    },
    ssl: { mode: 'disable', caPath: undefined },
    lifecycle: {
      connectMaxAttempts: 1,
      connectRetryInitialDelayMs: 1,
      connectRetryMaxDelayMs: 1,
      connectStartupTimeoutMs: 1_000,
      ...lifecycleOverrides,
    },
  };
  return {
    service: new DatabaseConnectionLifecycleService(
      client,
      configuration,
      logger as unknown as ApplicationLoggerService,
      undefined,
    ),
    logger,
  };
}
