import { ServiceUnavailableException } from '@nestjs/common';
import { ApplicationState } from '../../common/enums/application-state.enum.js';
import { RequestContextService } from '../../common/services/request-context.service.js';
import type { RequiredHealthProbe } from '../../common/interfaces/health-check.interface.js';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import { ApplicationHealthIndicator } from './application-health.indicator.js';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  it('returns not ready while the lifecycle is starting and logs a safe event once', async () => {
    const context = createHealthService({ lifecycleState: ApplicationState.Starting });

    await expect(context.service.checkReadiness()).resolves.toEqual({ status: 'error' });
    await expect(context.service.checkReadiness()).resolves.toEqual({ status: 'error' });
    expect(context.healthCheck.check).not.toHaveBeenCalled();
    expect(context.logger.warn).toHaveBeenCalledTimes(1);
    expect(context.logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'health.readiness.failed',
        reason: 'application_lifecycle',
        requestId: 'server-generated-id',
      }),
      expect.any(String),
      expect.any(String),
    );
  });

  it('returns ready when lifecycle and all configured required checks pass', async () => {
    const probe = vi.fn().mockResolvedValue(true);
    const context = createHealthService({
      requiredProbes: [{ name: 'storage', check: probe }],
    });

    await expect(context.service.checkReadiness()).resolves.toEqual({ status: 'ok' });
    expect(context.healthCheck.check).toHaveBeenCalledTimes(1);
    expect(context.applicationIndicator.checkApplication).toHaveBeenCalledTimes(1);
  });

  it('maps Terminus dependency failures to the minimal not-ready result', async () => {
    const context = createHealthService({
      healthResult: new ServiceUnavailableException({ status: 'error' }),
    });

    await expect(context.service.checkReadiness()).resolves.toEqual({ status: 'error' });
    expect(context.logger.warn).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'health.readiness.failed' }),
      expect.any(String),
      expect.any(String),
    );
  });

  it('bounds readiness when an indicator hangs and shares the in-flight check', async () => {
    const neverSettles = new Promise<{ status: 'ok' }>(() => undefined);
    const context = createHealthService({
      timeoutMs: 10,
      healthResult: neverSettles,
    });

    const results = await Promise.all([
      context.service.checkReadiness(),
      context.service.checkReadiness(),
    ]);

    expect(results).toEqual([{ status: 'error' }, { status: 'error' }]);
    expect(context.healthCheck.check).toHaveBeenCalledTimes(1);
  });

  it('does not start a second execution while a timed-out probe ignores cancellation', async () => {
    let resolveProbe: ((value: boolean) => void) | undefined;
    let executions = 0;
    const probe: RequiredHealthProbe = {
      name: 'slow-required-check',
      check: vi.fn(() => {
        executions += 1;
        return executions === 1
          ? new Promise<boolean>((resolve) => {
              resolveProbe = resolve;
            })
          : Promise.resolve(true);
      }),
    };
    const context = createHealthService({ requiredProbes: [probe] });
    const internals = context.service as unknown as {
      runRequiredProbe: (
        requiredProbe: RequiredHealthProbe,
        signal: AbortSignal,
      ) => Promise<boolean>;
    };
    const abortController = new AbortController();
    const first = internals.runRequiredProbe(probe, abortController.signal);

    await expect(
      internals.runRequiredProbe(probe, abortController.signal),
    ).rejects.toThrow('still running');
    expect(resolveProbe).toBeDefined();
    expect(probe.check).toHaveBeenCalledTimes(1);

    resolveProbe?.(true);
    await expect(first).resolves.toBe(true);
    await expect(
      internals.runRequiredProbe(probe, abortController.signal),
    ).resolves.toBe(true);
    expect(probe.check).toHaveBeenCalledTimes(2);
  });

  it('keeps liveness healthy without checking readiness or dependencies', async () => {
    const context = createHealthService({ lifecycleState: ApplicationState.ShuttingDown });

    await expect(context.service.checkLiveness()).resolves.toEqual({ status: 'ok' });
    expect(context.healthCheck.check).toHaveBeenCalledTimes(1);
  });
});

interface HealthServiceTestOptions {
  lifecycleState?: ApplicationState;
  timeoutMs?: number;
  healthResult?: Promise<{ status: 'ok' }> | ServiceUnavailableException;
  requiredProbes?: readonly { name: string; check: (signal: AbortSignal) => boolean | void | Promise<boolean | void> }[];
}

function createHealthService(options: HealthServiceTestOptions = {}) {
  let currentState = options.lifecycleState ?? ApplicationState.Ready;
  const healthCheck = {
    check: vi.fn(() => {
      if (options.healthResult instanceof ServiceUnavailableException) {
        return Promise.reject(options.healthResult);
      }
      return options.healthResult ?? Promise.resolve({ status: 'ok' as const });
    }),
  };
  const healthIndicator = {
    check: vi.fn(() => ({
      attempt: vi.fn(() => ({
        withTimeout: vi.fn(() => ({
          withSuccessData: vi.fn(() => ({})),
        })),
      })),
    })),
  };
  const applicationIndicator = {
    checkApplication: vi.fn(() => ({})),
  };
  const lifecycle = {
    get isReady() {
      return currentState === ApplicationState.Ready;
    },
    set state(value: ApplicationState) {
      currentState = value;
    },
  };
  const requestContext = { getRequestId: vi.fn(() => 'server-generated-id') };
  const logger = {
    warn: vi.fn(),
  } as unknown as Pick<ApplicationLoggerService, 'warn'>;
  const service = new HealthService(
    healthCheck as never,
    healthIndicator as never,
    applicationIndicator as unknown as ApplicationHealthIndicator,
    lifecycle as never,
    requestContext as unknown as RequestContextService,
    logger as ApplicationLoggerService,
    { timeoutMs: options.timeoutMs ?? 50 },
    options.requiredProbes ?? [],
  );

  return { service, healthCheck, healthIndicator, applicationIndicator, lifecycle, logger };
}
