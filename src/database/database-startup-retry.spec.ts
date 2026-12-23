import {
  calculateRetryDelayMs,
  connectWithRetry,
  DatabaseStartupRetryError,
} from './database-startup-retry.js';

describe('database startup retry policy', () => {
  const classifyTemporary = () => ({
    category: 'network_unavailable' as const,
    retryable: true,
  });

  it('starts immediately, applies exponential delays, and counts the first attempt', async () => {
    let now = 0;
    let attempts = 0;
    const waits: number[] = [];
    const scheduledRetries: Array<{
      failedAttempt: number;
      nextAttempt: number;
      maxAttempts: number;
      delayMs: number;
      elapsedMs: number;
      category: string;
    }> = [];
    const controller = new AbortController();

    const result = await connectWithRetry(
      async () => {
        attempts += 1;
        if (attempts < 4) {
          throw { code: 'ECONNREFUSED' };
        }
      },
      classifyTemporary,
      {
        maxAttempts: 4,
        initialDelayMs: 100,
        maxDelayMs: 400,
        startupTimeoutMs: 2_000,
        connectionTimeoutMs: 100,
      },
      controller.signal,
      {
        now: () => now,
        random: () => 0,
        onRetry: (retry) => scheduledRetries.push(retry),
        wait: async (delay) => {
          waits.push(delay);
          now += delay;
        },
      },
    );

    expect(result).toEqual({ attempts: 4, elapsedMs: 700 });
    expect(waits).toEqual([100, 200, 400]);
    expect(scheduledRetries).toEqual([
      expect.objectContaining({ failedAttempt: 1, nextAttempt: 2, maxAttempts: 4, delayMs: 100 }),
      expect.objectContaining({ failedAttempt: 2, nextAttempt: 3, maxAttempts: 4, delayMs: 200 }),
      expect.objectContaining({ failedAttempt: 3, nextAttempt: 4, maxAttempts: 4, delayMs: 400 }),
    ]);
  });

  it('caps exponential backoff and keeps positive jitter within 25 percent and the configured maximum', () => {
    expect(calculateRetryDelayMs(1, 1_000, 8_000, 0)).toBe(1_000);
    expect(calculateRetryDelayMs(1, 1_000, 8_000, 0.99)).toBe(1_248);
    expect(calculateRetryDelayMs(5, 1_000, 8_000, 0.99)).toBe(8_000);
    expect(calculateRetryDelayMs(6, 1_000, 8_000, 0.99)).toBe(8_000);
  });

  it('does not wait or attempt again after the final failed attempt', async () => {
    const connect = vi.fn(async () => {
      throw { code: 'ECONNREFUSED' };
    });
    const wait = vi.fn(async () => undefined);

    await expect(
      connectWithRetry(
        connect,
        classifyTemporary,
        {
          maxAttempts: 2,
          initialDelayMs: 5,
          maxDelayMs: 10,
          startupTimeoutMs: 100,
          connectionTimeoutMs: 1,
        },
        new AbortController().signal,
        { now: () => 0, random: () => 0, wait },
      ),
    ).rejects.toMatchObject({
      kind: 'retry_exhausted',
      attempts: 2,
      localizedMessage: {
        en: expect.stringContaining('configured attempts'),
        ar: expect.any(String),
      },
    });
    expect(connect).toHaveBeenCalledTimes(2);
    expect(wait).toHaveBeenCalledTimes(1);
  });

  it('fails immediately on permanent and unknown errors', async () => {
    const connect = vi.fn(async () => {
      throw { code: 'P1000' };
    });
    const wait = vi.fn(async () => undefined);

    await expect(
      connectWithRetry(
        connect,
        (error) => ({
          category: error.code === 'P1000' ? 'authentication' : 'unknown',
          retryable: false,
        }),
        {
          maxAttempts: 5,
          initialDelayMs: 5,
          maxDelayMs: 10,
          startupTimeoutMs: 100,
          connectionTimeoutMs: 1,
        },
        new AbortController().signal,
        { now: () => 0, wait },
      ),
    ).rejects.toMatchObject({ kind: 'non_retryable', category: 'authentication' });
    expect(connect).toHaveBeenCalledTimes(1);
    expect(wait).not.toHaveBeenCalled();
  });

  it('does not start another attempt when the remaining deadline cannot fit the delay and attempt timeout', async () => {
    let now = 0;
    const connect = vi.fn(async () => {
      throw { code: 'ECONNREFUSED' };
    });

    await expect(
      connectWithRetry(
        connect,
        classifyTemporary,
        {
          maxAttempts: 5,
          initialDelayMs: 100,
          maxDelayMs: 200,
          startupTimeoutMs: 399,
          connectionTimeoutMs: 100,
        },
        new AbortController().signal,
        {
          now: () => now,
          random: () => 0,
          wait: async (delay) => {
            now += delay;
          },
        },
      ),
    ).rejects.toMatchObject({
      kind: 'deadline_exceeded',
      attempts: 2,
      category: 'network_unavailable',
    });
    expect(connect).toHaveBeenCalledTimes(2);
  });

  it('cancels a pending retry wait when shutdown aborts the signal', async () => {
    const controller = new AbortController();
    const connect = vi.fn(async () => {
      throw { code: 'ECONNREFUSED' };
    });

    const operation = connectWithRetry(
      connect,
      classifyTemporary,
      {
        maxAttempts: 5,
        initialDelayMs: 100,
        maxDelayMs: 200,
        startupTimeoutMs: 1_000,
        connectionTimeoutMs: 10,
      },
      controller.signal,
      {
        now: () => 0,
        wait: async (_delay, signal) => {
          controller.abort();
          if (signal.aborted) {
            throw new Error('aborted');
          }
        },
      },
    );

    await expect(operation).rejects.toBeInstanceOf(DatabaseStartupRetryError);
    await expect(operation).rejects.toMatchObject({ kind: 'cancelled', attempts: 1 });
    expect(connect).toHaveBeenCalledTimes(1);
  });

  it('does not begin even the first attempt when there is insufficient budget', async () => {
    const connect = vi.fn(async () => undefined);

    await expect(
      connectWithRetry(
        connect,
        classifyTemporary,
        {
          maxAttempts: 1,
          initialDelayMs: 1,
          maxDelayMs: 1,
          startupTimeoutMs: 99,
          connectionTimeoutMs: 100,
        },
        new AbortController().signal,
        { now: () => 0 },
      ),
    ).rejects.toMatchObject({ kind: 'deadline_exceeded', attempts: 0 });
    expect(connect).not.toHaveBeenCalled();
  });
});
