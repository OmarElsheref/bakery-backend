import {
  Inject,
  Injectable,
  type BeforeApplicationShutdown,
  type OnApplicationShutdown,
  type OnModuleDestroy,
} from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import { ApplicationState } from '../../common/enums/application-state.enum.js';
import { ApplicationLoggerService } from '../logging/application-logger.service.js';
import { lifecycleConfig } from '../../config/lifecycle.config.js';
import { RequestDrainService } from './request-drain.service.js';

export const PROCESS_TERMINATOR = Symbol('PROCESS_TERMINATOR');

export type ProcessTerminator = (exitCode: number) => void;

@Injectable()
export class ApplicationLifecycleService
  implements OnModuleDestroy, BeforeApplicationShutdown, OnApplicationShutdown
{
  private currentState = ApplicationState.Starting;
  private shutdownTimer: NodeJS.Timeout | undefined;
  private shutdownSignal: string | undefined;

  constructor(
    @Inject(lifecycleConfig.KEY)
    private readonly config: ConfigType<typeof lifecycleConfig>,
    private readonly logger: ApplicationLoggerService,
    @Inject(PROCESS_TERMINATOR)
    private readonly terminateProcess: ProcessTerminator,
    private readonly requestDrain: RequestDrainService,
  ) {}

  get state(): ApplicationState {
    return this.currentState;
  }

  get isReady(): boolean {
    return this.currentState === ApplicationState.Ready;
  }

  markReady(): void {
    if (this.currentState !== ApplicationState.Starting) {
      throw new Error(
        `Cannot mark application ready from state ${this.currentState}.`,
      );
    }
    this.currentState = ApplicationState.Ready;
  }

  beginShutdown(signal: string | undefined = undefined): boolean {
    if (
      this.currentState === ApplicationState.ShuttingDown ||
      this.currentState === ApplicationState.Stopped
    ) {
      return false;
    }

    this.currentState = ApplicationState.ShuttingDown;
    this.logger.warn(
      {
        event: 'application.shutdown.started',
        ...(signal === undefined ? {} : { signal }),
      },
      'Application shutdown started',
      ApplicationLifecycleService.name,
    );

    this.shutdownTimer = setTimeout(() => {
      this.logger.error(
        {
          event: 'application.shutdown.timeout',
          timeoutMs: this.config.shutdownTimeoutMs,
        },
        'Application shutdown deadline exceeded; forcing process termination',
        ApplicationLifecycleService.name,
      );
      this.terminateProcess(1);
    }, this.config.shutdownTimeoutMs);
    this.shutdownTimer.unref();
    return true;
  }

  onModuleDestroy(): void {
    this.beginShutdown();
  }

  async beforeApplicationShutdown(signal?: string): Promise<void> {
    this.logShutdownSignal(signal);

    this.requestDrain.beginDraining();
    this.logger.info(
      { event: 'application.shutdown.draining' },
      'Rejecting new requests and draining active HTTP responses',
      ApplicationLifecycleService.name,
    );
    await this.requestDrain.waitUntilIdle();
    this.logger.info(
      { event: 'application.shutdown.drain_completed' },
      'Active HTTP requests drained',
      ApplicationLifecycleService.name,
    );
  }

  onApplicationShutdown(signal?: string): void {
    if (
      this.currentState !== ApplicationState.ShuttingDown &&
      this.currentState !== ApplicationState.Stopped
    ) {
      this.beginShutdown(signal);
    }
    this.clearShutdownTimer();
    if (this.currentState === ApplicationState.Stopped) {
      return;
    }
    this.currentState = ApplicationState.Stopped;
    this.logger.info(
      { event: 'application.shutdown.completed' },
      'Application shutdown completed',
      ApplicationLifecycleService.name,
    );
  }

  private clearShutdownTimer(): void {
    if (this.shutdownTimer !== undefined) {
      clearTimeout(this.shutdownTimer);
      this.shutdownTimer = undefined;
    }
  }

  private logShutdownSignal(signal: string | undefined): void {
    if (signal === undefined || this.shutdownSignal !== undefined) {
      return;
    }
    this.shutdownSignal = signal;
    this.logger.info(
      {
        event: 'application.shutdown.signal_received',
        signal,
      },
      'Application shutdown signal received',
      ApplicationLifecycleService.name,
    );
  }
}

