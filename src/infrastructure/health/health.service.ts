import {
  Inject,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { HealthCheckService, HealthIndicatorService } from '@nestjs/terminus';
import { type ConfigType } from '@nestjs/config';
import type { HealthIndicatorFunction } from '@nestjs/terminus';
import { RequestContextService } from '../../common/services/request-context.service.js';
import type { RequiredHealthProbe } from '../../common/interfaces/health-check.interface.js';
import { REQUIRED_HEALTH_PROBES } from '../../common/interfaces/health-check.interface.js';
import { healthConfig } from '../../config/health.config.js';
import { ApplicationLifecycleService } from '../lifecycle/lifecycle.service.js';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import { ApplicationHealthIndicator } from './application-health.indicator.js';

@Injectable()
export class HealthService {
  private readinessPromise: Promise<boolean> | undefined;
  private readinessFailureLogged = false;
  private readonly activeProbeChecks = new Map<string, Promise<boolean>>();

  constructor(
    private readonly healthCheck: HealthCheckService,
    private readonly healthIndicator: HealthIndicatorService,
    private readonly applicationIndicator: ApplicationHealthIndicator,
    private readonly lifecycle: ApplicationLifecycleService,
    private readonly requestContext: RequestContextService,
    private readonly logger: ApplicationLoggerService,
    @Inject(healthConfig.KEY)
    private readonly config: ConfigType<typeof healthConfig>,
    @Inject(REQUIRED_HEALTH_PROBES)
    private readonly requiredProbes: readonly RequiredHealthProbe[],
  ) {
    const names = requiredProbes.map((probe) => probe.name);
    if (
      names.some(
        (name) =>
          !/^[a-z][a-z0-9_-]{0,63}$/u.test(name) || name === 'application',
      ) || new Set(names).size !== names.length
    ) {
      throw new TypeError('Required health probe names must be safe and unique.');
    }
  }

  async checkLiveness(): Promise<{ status: 'ok' }> {
    try {
      await this.healthCheck.check([
        this.healthIndicator
          .check('liveness')
          .attempt(() => true)
          .withTimeout(this.config.timeoutMs)
          .withSuccessData({ responsive: true }),
      ]);
    } catch (error) {
      if (!isTerminusShutdown(error)) {
        throw error;
      }
    }
    return { status: 'ok' };
  }

  async checkReadiness(): Promise<{ status: 'ok' | 'error' }> {
    if (!this.lifecycle.isReady) {
      this.logReadinessFailure('application_lifecycle');
      return { status: 'error' };
    }

    let check = this.readinessPromise;
    if (check === undefined) {
      const createdCheck = this.runReadinessChecks();
      this.readinessPromise = createdCheck;
      void createdCheck.then(
        () => this.clearReadinessPromise(createdCheck),
        () => this.clearReadinessPromise(createdCheck),
      );
      check = createdCheck;
    }

    const ready = await raceWithTimeout(check, this.config.timeoutMs);
    if (!ready || !this.lifecycle.isReady) {
      this.logReadinessFailure('required_check_failed');
      return { status: 'error' };
    }

    this.readinessFailureLogged = false;
    return { status: 'ok' };
  }

  private async runReadinessChecks(): Promise<boolean> {
    const indicators: HealthIndicatorFunction[] = [
      this.applicationIndicator.checkApplication(),
      ...this.requiredProbes.map((probe) =>
        this.healthIndicator
          .check(probe.name)
          .attempt(({ signal }) => this.runRequiredProbe(probe, signal))
          .withTimeout(this.config.timeoutMs)
          .withSuccessData({ ready: true }),
      ),
    ];

    try {
      const result = await this.healthCheck.check(indicators);
      return result.status === 'ok';
    } catch (error) {
      if (isTerminusFailure(error)) {
        return false;
      }
      throw error;
    }
  }

  private runRequiredProbe(
    probe: RequiredHealthProbe,
    signal: AbortSignal,
  ): Promise<boolean> {
    const active = this.activeProbeChecks.get(probe.name);
    if (active !== undefined) {
      return Promise.reject(new Error('Required health probe is still running.'));
    }

    const operation = Promise.resolve().then(async () => {
      const passed = await probe.check(signal);
      if (passed === false) {
        throw new Error('Required health indicator did not pass.');
      }
      return true;
    });
    this.activeProbeChecks.set(probe.name, operation);
    void operation.then(
      () => this.clearProbeCheck(probe.name, operation),
      () => this.clearProbeCheck(probe.name, operation),
    );
    return operation;
  }

  private clearProbeCheck(name: string, operation: Promise<boolean>): void {
    if (this.activeProbeChecks.get(name) === operation) {
      this.activeProbeChecks.delete(name);
    }
  }

  private logReadinessFailure(reason: string): void {
    if (this.readinessFailureLogged) {
      return;
    }
    this.readinessFailureLogged = true;
    const requestId = this.requestContext.getRequestId();
    this.logger.warn(
      {
        event: 'health.readiness.failed',
        reason,
        ...(requestId === undefined ? {} : { requestId }),
      },
      'Application readiness check failed',
      HealthService.name,
    );
  }

  private clearReadinessPromise(check: Promise<boolean>): void {
    if (this.readinessPromise === check) {
      this.readinessPromise = undefined;
    }
  }
}

function raceWithTimeout(
  check: Promise<boolean>,
  timeoutMs: number,
): Promise<boolean> {
  return new Promise<boolean>((resolve, reject) => {
    const timer = setTimeout(() => resolve(false), timeoutMs);
    timer.unref();
    check.then(
      (result) => {
        clearTimeout(timer);
        resolve(result);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function isTerminusFailure(error: unknown): boolean {
  if (!(error instanceof ServiceUnavailableException)) {
    return false;
  }
  const response = error.getResponse();
  return (
    typeof response === 'object' &&
    response !== null &&
    'status' in response &&
    (response.status === 'error' || response.status === 'shutting_down')
  );
}

function isTerminusShutdown(error: unknown): boolean {
  if (!(error instanceof ServiceUnavailableException)) {
    return false;
  }
  const response = error.getResponse();
  return (
    typeof response === 'object' &&
    response !== null &&
    'status' in response &&
    response.status === 'shutting_down'
  );
}

