import {
  Inject,
  Injectable,
  Optional,
  type BeforeApplicationShutdown,
  type OnApplicationBootstrap,
  type OnModuleDestroy,
} from '@nestjs/common';
import { type ConfigType } from '@nestjs/config';
import { databaseConfig } from '../config/database.config.js';
import { ApplicationLifecycleService } from '../infrastructure/lifecycle/lifecycle.service.js';
import { ApplicationLoggerService } from '../infrastructure/logging/application-logger.service.js';
import { classifyDatabaseFailure } from './database-failure-classification.js';
import type { DatabaseClientLifecycle } from './database-client-lifecycle.interface.js';
import {
  connectWithRetry,
  DatabaseStartupRetryError,
} from './database-startup-retry.js';
import { DATABASE_CLIENT_LIFECYCLE } from './database.tokens.js';
import type { LocalizedMessage } from '../common/interfaces/localized-message.interface.js';

type DatabaseLifecycleState =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'closing'
  | 'closed'
  | 'failed';

@Injectable()
export class DatabaseConnectionLifecycleService
  implements OnApplicationBootstrap, OnModuleDestroy, BeforeApplicationShutdown {
  private currentState: DatabaseLifecycleState = 'idle';
  private readonly shutdownController = new AbortController();
  private initializationPromise: Promise<void> | undefined;
  private disconnectPromise: Promise<void> | undefined;
  private shutdownPromise: Promise<void> | undefined;
  private shutdownTaskRegistered = false;

  constructor(
    @Inject(DATABASE_CLIENT_LIFECYCLE)
    private readonly client: DatabaseClientLifecycle,
    @Inject(databaseConfig.KEY)
    private readonly configuration: ConfigType<typeof databaseConfig>,
    @Optional()
    private readonly logger?: ApplicationLoggerService,
    @Optional()
    private readonly applicationLifecycle?: ApplicationLifecycleService,
  ) {
    if (applicationLifecycle !== undefined) {
      applicationLifecycle.registerAfterDrainTask(
        'database',
        () => this.shutdownAfterDrain(),
      );
      this.shutdownTaskRegistered = true;
    }
  }

  get state(): DatabaseLifecycleState {
    return this.currentState;
  }

  onApplicationBootstrap(): Promise<void> {
    return this.initialize();
  }

  initialize(): Promise<void> {
    if (this.initializationPromise !== undefined) {
      return this.initializationPromise;
    }
    if (this.currentState === 'closing' || this.currentState === 'closed') {
      return Promise.reject(
        new DatabaseStartupRetryError('cancelled', 'unknown', 0, 0),
      );
    }

    this.currentState = 'connecting';
    this.log(
      'info',
      'database.connection.started',
      'Starting the required database connection',
      { maxAttempts: this.configuration.lifecycle.connectMaxAttempts },
    );
    this.initializationPromise = this.initializeOnce();
    return this.initializationPromise;
  }

  onModuleDestroy(): void {
    if (this.currentState === 'closed') {
      return;
    }
    this.currentState = 'closing';
    this.shutdownController.abort();
  }

  beforeApplicationShutdown(): Promise<void> | undefined {
    if (this.shutdownTaskRegistered) {
      return undefined;
    }
    return this.shutdownAfterDrain();
  }

  shutdownAfterDrain(): Promise<void> {
    if (this.shutdownPromise !== undefined) {
      return this.shutdownPromise;
    }
    this.currentState = 'closing';
    this.shutdownController.abort();
    this.shutdownPromise = this.finishShutdown();
    return this.shutdownPromise;
  }

  private async initializeOnce(): Promise<void> {
    try {
      const result = await connectWithRetry(
        () => this.client.connectAndVerify(),
        classifyDatabaseFailure,
        {
          maxAttempts: this.configuration.lifecycle.connectMaxAttempts,
          initialDelayMs:
            this.configuration.lifecycle.connectRetryInitialDelayMs,
          maxDelayMs: this.configuration.lifecycle.connectRetryMaxDelayMs,
          startupTimeoutMs:
            this.configuration.lifecycle.connectStartupTimeoutMs,
          connectionTimeoutMs: this.configuration.pool.connectionTimeoutMillis,
        },
        this.shutdownController.signal,
        {
          onRetry: (retry) => {
            this.log(
              'warn',
              'database.connection.retry_scheduled',
              'A temporary database failure will be retried',
              {
                attempt: retry.failedAttempt,
                nextAttempt: retry.nextAttempt,
                maxAttempts: retry.maxAttempts,
                retryDelayMs: retry.delayMs,
                elapsedMs: Math.round(retry.elapsedMs),
                category: retry.category,
              },
            );
          },
        },
      );
      if (this.shutdownController.signal.aborted) {
        throw new DatabaseStartupRetryError(
          'cancelled',
          'unknown',
          result.attempts,
          result.elapsedMs,
        );
      }
      this.currentState = 'connected';
      this.log(
        'info',
        'database.connection.established',
        'Required database connection established',
        {
          attempts: result.attempts,
          maxAttempts: this.configuration.lifecycle.connectMaxAttempts,
          elapsedMs: Math.round(result.elapsedMs),
        },
      );
    } catch (error) {
      this.currentState = this.shutdownController.signal.aborted
        ? 'closing'
        : 'failed';
      if (error instanceof DatabaseStartupRetryError) {
        this.log(
          error.kind === 'cancelled' ? 'info' : 'error',
          error.kind === 'cancelled'
            ? 'database.connection.cancelled'
            : 'database.connection.failed',
          error.kind === 'cancelled'
            ? 'Database startup was cancelled during shutdown'
            : 'Database startup failed within the configured policy',
          {
            category: error.category,
            failureKind: error.kind,
            attempts: error.attempts,
            maxAttempts: this.configuration.lifecycle.connectMaxAttempts,
            elapsedMs: Math.round(error.elapsedMs),
          },
        );
      } else {
        this.log(
          'error',
          'database.connection.failed',
          'Database startup failed with an unclassified error',
          {
            category: 'unknown',
            failureKind: 'non_retryable',
            attempts: 1,
            maxAttempts: this.configuration.lifecycle.connectMaxAttempts,
          },
        );
      }
      try {
        await this.disconnectOnce();
      } catch {
      }
      throw error instanceof DatabaseStartupRetryError
        ? error
        : new DatabaseStartupRetryError('non_retryable', 'unknown', 1, 0);
    }
  }

  private async finishShutdown(): Promise<void> {
    this.log(
      'info',
      'database.shutdown.started',
      'Closing database resources after HTTP request draining',
    );
    if (this.initializationPromise !== undefined) {
      try {
        await this.initializationPromise;
      } catch {
      }
    }

    try {
      await this.disconnectOnce();
      this.currentState = 'closed';
      this.log(
        'info',
        'database.shutdown.completed',
        'Database resources closed',
      );
    } catch {
      this.currentState = 'closed';
      this.log(
        'error',
        'database.shutdown.failed',
        'Database resources could not be fully released',
      );
      throw new DatabaseShutdownCleanupError();
    }
  }

  private disconnectOnce(): Promise<void> {
    this.disconnectPromise ??= this.client.disconnect();
    return this.disconnectPromise;
  }

  private log(
    level: 'info' | 'warn' | 'error',
    event: string,
    message: string,
    fields: Record<string, unknown> = {},
  ): void {
    this.logger?.[level]({ event, ...fields }, message, 'Database');
  }
}

export class DatabaseShutdownCleanupError extends Error {
  readonly localizedMessage: LocalizedMessage = {
    en: 'Database shutdown failed because resources could not be fully released.',
    ar: 'فشل إغلاق قاعدة البيانات بسبب تعذر تحرير جميع الموارد.',
  };

  constructor() {
    super('Database shutdown failed because resources could not be fully released.');
    this.name = 'DatabaseShutdownCleanupError';
  }
}
