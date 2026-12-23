import { ApplicationState } from '../../common/enums/application-state.enum.js';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import {
  ApplicationLifecycleService,
  type ProcessTerminator,
} from './lifecycle.service.js';

describe('ApplicationLifecycleService', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('moves from starting to ready exactly once', () => {
    const { service } = createService();

    expect(service.state).toBe(ApplicationState.Starting);
    service.markReady();
    expect(service.isReady).toBe(true);
    expect(service.state).toBe(ApplicationState.Ready);
    expect(() => service.markReady()).toThrow(/Cannot mark application ready/u);
  });

  it('starts one bounded shutdown timer and clears it after shutdown', async () => {
    vi.useFakeTimers();
    const { service, logger, terminate } = createService(25);

    service.markReady();
    expect(service.beginShutdown('SIGTERM')).toBe(true);
    expect(service.beginShutdown('SIGINT')).toBe(false);
    expect(service.isReady).toBe(false);
    expect(service.state).toBe(ApplicationState.ShuttingDown);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'application.shutdown.started',
        signal: 'SIGTERM',
      }),
      expect.any(String),
      expect.any(String),
    );

    await service.beforeApplicationShutdown('SIGTERM');
    service.onApplicationShutdown('SIGTERM');
    expect(service.state).toBe(ApplicationState.Stopped);
    expect(logger.info).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'application.shutdown.completed' }),
      expect.any(String),
      expect.any(String),
    );
    vi.advanceTimersByTime(30);
    expect(terminate).not.toHaveBeenCalled();
  });

  it('forces a non-zero process exit when graceful shutdown exceeds its deadline', async () => {
    vi.useFakeTimers();
    const { service, terminate, logger } = createService(15);

    service.beginShutdown();
    await vi.advanceTimersByTimeAsync(15);

    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'application.shutdown.timeout',
        timeoutMs: 15,
      }),
      expect.any(String),
      expect.any(String),
    );
    expect(terminate).toHaveBeenCalledWith(1);
  });

  it('marks shutdown as started from the Nest module destroy hook', () => {
    const { service, logger } = createService();

    service.onModuleDestroy();
    service.onModuleDestroy();

    expect(service.state).toBe(ApplicationState.ShuttingDown);
    expect(logger.warn).toHaveBeenCalledTimes(1);
    service.onApplicationShutdown();
  });

  it('runs registered cleanup after active HTTP responses drain', async () => {
    const order: string[] = [];
    const { service } = createService(30_000, order);
    service.registerAfterDrainTask('database', async () => {
      order.push('database.close');
    });

    await service.beforeApplicationShutdown('SIGTERM');

    expect(order).toEqual(['http.drained', 'database.close']);
  });

  it('continues later cleanup tasks and records sanitized cleanup failures', async () => {
    const { service, logger } = createService();
    const laterTask = vi.fn(async () => undefined);
    service.registerAfterDrainTask('database', async () => {
      throw new Error('postgresql://user:private-secret@localhost/db');
    });
    service.registerAfterDrainTask('later', laterTask);

    await service.beforeApplicationShutdown('SIGTERM');
    service.onApplicationShutdown('SIGTERM');

    expect(laterTask).toHaveBeenCalledOnce();
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'application.shutdown.cleanup_failed',
        cleanup: 'database',
      }),
      expect.any(String),
      expect.any(String),
    );
    expect(logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'application.shutdown.completed_with_errors',
        cleanupFailures: 1,
      }),
      expect.any(String),
      expect.any(String),
    );
    expect(JSON.stringify(logger.error.mock.calls)).not.toContain('private-secret');
  });
});

function createService(timeoutMs = 30_000, order: string[] = []): {
  service: ApplicationLifecycleService;
  logger: Pick<ApplicationLoggerService, 'info' | 'warn' | 'error'>;
  terminate: ReturnType<typeof vi.fn<ProcessTerminator>>;
} {
  const logger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  } as unknown as Pick<ApplicationLoggerService, 'info' | 'warn' | 'error'>;
  const terminate = vi.fn<ProcessTerminator>();
  const service = new ApplicationLifecycleService(
    { shutdownTimeoutMs: timeoutMs },
    logger as ApplicationLoggerService,
    terminate,
    {
      waitUntilIdle: vi.fn(async () => {
        order.push('http.drained');
      }),
      beginDraining: vi.fn(),
    } as never,
  );
  return { service, logger, terminate };
}
