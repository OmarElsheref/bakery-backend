# Database startup retry policy

## Attempt and deadline rules

The first attempt begins immediately. `DB_CONNECT_MAX_ATTEMPTS` counts every connection attempt, including the first. The policy stops on success, a permanent/unknown error, cancellation, exhausted attempts, or the startup deadline. It never sleeps after the final attempt.

After retryable failure number `n`, before attempt `n + 1`, the nominal delay is:

```text
min(DB_CONNECT_RETRY_MAX_DELAY_MS,
    DB_CONNECT_RETRY_INITIAL_DELAY_MS × 2^(n - 1))
```

The implementation adds positive integer jitter from zero through at most 25% of the nominal delay. Jitter is reduced as needed so the final delay never exceeds `DB_CONNECT_RETRY_MAX_DELAY_MS`. This spreads restarts while keeping the schedule bounded. With the proposed defaults, nominal delays are 1, 2, 4, and 8 seconds; later delays stay capped at 8 seconds.

Before an attempt, remaining startup time must be at least `DB_CONNECTION_TIMEOUT_MS`. Before sleeping, remaining time must fit both the selected delay and another connection timeout. If not, the operation stops with `deadline_exceeded` and does not begin that next attempt. Elapsed time is measured with the monotonic `performance.now()` clock.

The startup deadline bounds retry scheduling and acceptance of a result. It cannot forcibly cancel an in-flight Prisma operation: Prisma exposes no cancellation method for this adapter path. The `pg` connection timeout and PostgreSQL statement timeout bound their respective parts where they apply, but a delayed network/driver operation can settle after the configured deadline. See [connection lifecycle limitations](connection-lifecycle.md#deadline-and-driver-limits).

## Cancellation

`DatabaseConnectionLifecycleService.onModuleDestroy()` aborts its retry signal. A retry wait is interrupted immediately, and the next connection attempt will not begin. If shutdown starts while a connection attempt is already running, that attempt is allowed to settle; cleanup waits for it before `$disconnect()`. The existing application shutdown timer is the only hard process-level limit.

## Error handling

Only structured, recognized temporary failures are retried. Authentication, missing database, permission, TLS, configuration, and unrecognized errors stop immediately. Raw message matching is not used. See [failure classification](database-failure-classification.md).

Retry tests inject a monotonic clock, random source, and wait function, so the exponential schedule, deadline, jitter, and cancellation are tested without real multi-second delays. This policy never retries business operations.
