# Database connection lifecycle

## Scope and startup selection

Phase 5.5 adds runtime startup and shutdown ownership for the existing generated, model-free Prisma Client. It adds no business queries, data models, migrations, tables, or database health endpoint.

`AppModule` imports `DatabaseModule` when the runtime process has `NODE_ENV=production`. This makes the database required in production without forcing a live database on unit tests, schema validation, client generation, or ordinary development/test startup. A development or test feature can explicitly import `DatabaseModule`; in that case the existing runtime URL rules apply and the module's lifecycle provider connects during bootstrap. Production has no configuration bypass.

## Startup sequence

1. The existing `ConfigModule` validates application and database variables. Production requires `DATABASE_URL` and `DB_SSL_MODE=verify-full`.
2. Nest creates the singleton `PrismaService` with the existing `PrismaPg` adapter. Constructing either object alone is not treated as proof of a database connection.
3. `DatabaseConnectionLifecycleService.onApplicationBootstrap()` calls the Prisma lifecycle method. That method calls `$connect()` and runs read-only `SELECT 1` with `$queryRaw` to verify that a real database operation completes.
4. Only after Nest initialization succeeds does `main.ts` call `listen()`. The existing `ApplicationLifecycleService` marks the app ready after the listener starts.

`OnApplicationBootstrap` is used because Nest runs it as part of application initialization, before the HTTP listener is opened. There is one startup path and one Prisma provider. No migration, seed, business query, or transaction runs during startup.

The lifecycle service memoizes the initialization promise. Concurrent calls share it, success is not repeated, failure does not claim a connected state, and initialization after shutdown begins is rejected.

## Runtime failures and readiness

This is a startup connection policy, not a background reconnection service. After startup, normal queries can still fail during a database outage. In the installed `pg` pool, an idle client error is emitted to the adapter's registered safe handler and that client is removed; a later pool query can create a replacement client. The Prisma PostgreSQL adapter marks a query connection unhealthy when its query fails. Neither behavior guarantees that an in-flight query succeeds, and a failed business query is returned to its caller without replay. A failed write can have an ambiguous outcome, so retrying business work requires a future idempotency and transaction policy.

Readiness reflects completed application startup. This phase does not add a periodic database probe or change the existing health endpoints. A later readiness-health integration can verify database availability without creating a second pool or startup path.

## Configuration

| Variable | Default | Purpose |
| --- | ---: | --- |
| `DB_CONNECT_MAX_ATTEMPTS` | `5` | Total attempts, including the first one. |
| `DB_CONNECT_RETRY_INITIAL_DELAY_MS` | `1000` | Initial exponential-backoff delay. |
| `DB_CONNECT_RETRY_MAX_DELAY_MS` | `8000` | Upper bound for one delay, including jitter. |
| `DB_CONNECT_STARTUP_TIMEOUT_MS` | `45000` | Overall deadline used to decide whether a retry or next attempt can start. |
| `DB_CONNECTION_TIMEOUT_MS` | `5000` | Existing `pg` connection timeout used by the adapter. |

Defaults are proposed initial infrastructure values, not production performance settings. Validation rejects malformed explicit values, unsafe integers, values outside documented limits, an initial delay above the maximum, and a startup timeout shorter than one connection timeout. Shutdown uses the existing `SHUTDOWN_TIMEOUT_MS` only.

See [retry behavior](connection-retry-policy.md), [failure categories](database-failure-classification.md), and [shutdown ordering](database-graceful-shutdown.md).

## Deadline and driver limits

Retry timing uses `performance.now()` and checks the startup deadline before each connection attempt and before each retry wait. It does not start another attempt if the remaining time cannot cover that wait plus at least one configured driver connection timeout.

The installed Prisma API does not provide cancellation for an in-flight `$connect()` or query. The implementation does not use `Promise.race` as fake cancellation. `pg`'s `connectionTimeoutMillis` bounds establishing a client connection, and the existing PostgreSQL `statement_timeout` applies to the verification query. A driver or network failure after connection establishment can still take longer than the scheduling deadline to settle. During shutdown, the existing application-wide `SHUTDOWN_TIMEOUT_MS` remains the hard process termination policy. No unsupported Prisma cancellation API or extra pool is introduced.

## Safe logging

Lifecycle logs use `database.connection.started`, `database.connection.retry_scheduled`, `database.connection.established`, `database.connection.failed`, and database shutdown events. Retry entries include failed/next attempt, configured maximum, delay, elapsed time, and safe category. They omit raw errors, causes, connection strings, host, username, password, and certificate paths. The existing `ApplicationLoggerService` redacts metadata and the adapter's idle-pool error handler logs only a stable event. Structured startup and shutdown error objects retain the project's English/Arabic `LocalizedMessage` contract; startup failures remain outside the HTTP exception-filter path.
