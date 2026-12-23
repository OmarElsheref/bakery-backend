import type { DatabaseFailureCategory } from './database-failure-classification.js';
import type { LocalizedMessage } from '../common/interfaces/localized-message.interface.js';

export interface DatabaseStartupRetryConfiguration {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  startupTimeoutMs: number;
  connectionTimeoutMs: number;
}

export type DatabaseStartupRetryErrorKind =
  | 'retry_exhausted'
  | 'deadline_exceeded'
  | 'cancelled'
  | 'non_retryable';

export class DatabaseStartupRetryError extends Error {
  readonly localizedMessage: LocalizedMessage;

  constructor(
    readonly kind: DatabaseStartupRetryErrorKind,
    readonly category: DatabaseFailureCategory,
    readonly attempts: number,
    readonly elapsedMs: number,
  ) {
    const localizedMessage = startupRetryMessages[kind];
    super(localizedMessage.en);
    this.name = 'DatabaseStartupRetryError';
    this.localizedMessage = localizedMessage;
  }
}

export interface DatabaseStartupRetryDependencies {
  now?: () => number;
  random?: () => number;
  wait?: (delayMs: number, signal: AbortSignal) => Promise<void>;
  onRetry?: (retry: {
    failedAttempt: number;
    nextAttempt: number;
    maxAttempts: number;
    delayMs: number;
    elapsedMs: number;
    category: DatabaseFailureCategory;
  }) => void;
}

export async function connectWithRetry(
  connect: () => Promise<void>,
  classify: (error: unknown) => {
    category: DatabaseFailureCategory;
    retryable: boolean;
  },
  configuration: DatabaseStartupRetryConfiguration,
  signal: AbortSignal,
  dependencies: DatabaseStartupRetryDependencies = {},
): Promise<{ attempts: number; elapsedMs: number }> {
  const now = dependencies.now ?? (() => performance.now());
  const random = dependencies.random ?? Math.random;
  const wait = dependencies.wait ?? waitForRetry;
  const startedAt = now();
  const deadline = startedAt + configuration.startupTimeoutMs;

  for (let attempt = 1; attempt <= configuration.maxAttempts; attempt += 1) {
    if (signal.aborted) {
      throw new DatabaseStartupRetryError(
        'cancelled',
        'unknown',
        attempt - 1,
        elapsedSince(startedAt, now()),
      );
    }

    if (deadline - now() < configuration.connectionTimeoutMs) {
      throw new DatabaseStartupRetryError(
        'deadline_exceeded',
        'connection_timeout',
        attempt - 1,
        elapsedSince(startedAt, now()),
      );
    }

    try {
      await connect();
      const elapsedMs = elapsedSince(startedAt, now());
      if (signal.aborted) {
        throw new DatabaseStartupRetryError(
          'cancelled',
          'unknown',
          attempt,
          elapsedMs,
        );
      }
      if (now() > deadline) {
        throw new DatabaseStartupRetryError(
          'deadline_exceeded',
          'connection_timeout',
          attempt,
          elapsedMs,
        );
      }
      return { attempts: attempt, elapsedMs };
    } catch (error) {
      if (error instanceof DatabaseStartupRetryError) {
        throw error;
      }
      const failure = classify(error);
      const elapsedMs = elapsedSince(startedAt, now());
      if (!failure.retryable) {
        throw new DatabaseStartupRetryError(
          'non_retryable',
          failure.category,
          attempt,
          elapsedMs,
        );
      }
      if (attempt >= configuration.maxAttempts) {
        throw new DatabaseStartupRetryError(
          'retry_exhausted',
          failure.category,
          attempt,
          elapsedMs,
        );
      }

      const delayMs = calculateRetryDelayMs(
        attempt,
        configuration.initialDelayMs,
        configuration.maxDelayMs,
        random(),
      );
      if (deadline - now() < delayMs + configuration.connectionTimeoutMs) {
        throw new DatabaseStartupRetryError(
          'deadline_exceeded',
          failure.category,
          attempt,
          elapsedSince(startedAt, now()),
        );
      }

      dependencies.onRetry?.({
        failedAttempt: attempt,
        nextAttempt: attempt + 1,
        maxAttempts: configuration.maxAttempts,
        delayMs,
        elapsedMs: elapsedSince(startedAt, now()),
        category: failure.category,
      });

      try {
        await wait(delayMs, signal);
      } catch {
        throw new DatabaseStartupRetryError(
          'cancelled',
          failure.category,
          attempt,
          elapsedSince(startedAt, now()),
        );
      }
    }
  }

  throw new DatabaseStartupRetryError(
    'retry_exhausted',
    'unknown',
    configuration.maxAttempts,
    elapsedSince(startedAt, now()),
  );
}

const startupRetryMessages = {
  retry_exhausted: {
    en: 'Database connection failed after the configured attempts.',
    ar: 'فشل الاتصال بقاعدة البيانات بعد استنفاد المحاولات المحددة.',
  },
  deadline_exceeded: {
    en: 'Database startup deadline exceeded.',
    ar: 'انتهت المهلة المحددة لاتصال قاعدة البيانات عند بدء التشغيل.',
  },
  cancelled: {
    en: 'Database startup was cancelled during shutdown.',
    ar: 'تم إلغاء بدء اتصال قاعدة البيانات أثناء الإغلاق.',
  },
  non_retryable: {
    en: 'Database connection failed due to a permanent or unclassified error.',
    ar: 'فشل اتصال قاعدة البيانات بسبب خطأ دائم أو غير مصنف.',
  },
} as const satisfies Record<DatabaseStartupRetryErrorKind, LocalizedMessage>;

export function calculateRetryDelayMs(
  failedAttempt: number,
  initialDelayMs: number,
  maxDelayMs: number,
  randomValue: number,
): number {
  const exponentialDelay = Math.min(
    maxDelayMs,
    initialDelayMs * 2 ** Math.min(failedAttempt - 1, 52),
  );
  const random = Math.min(0.999_999_999, Math.max(0, randomValue));
  const jitterMaximum = Math.floor(exponentialDelay * 0.25);
  const jitterRoom = Math.max(0, maxDelayMs - exponentialDelay);
  const jitter = Math.floor(random * (Math.min(jitterMaximum, jitterRoom) + 1));
  return exponentialDelay + jitter;
}

async function waitForRetry(delayMs: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    throw new Error('Retry wait aborted.');
  }

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, delayMs);
    const abort = (): void => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      reject(new Error('Retry wait aborted.'));
    };
    signal.addEventListener('abort', abort, { once: true });
  });
}

function elapsedSince(start: number, now: number): number {
  return Math.max(0, now - start);
}
