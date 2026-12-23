# Typed database configuration

## Architecture

Phase 5.2 adds one `database` namespace with NestJS `registerAs`. It is included in the existing global `ConfigModule.forRoot(...)` registration; `ConfigModule.forRoot` is still called once. The namespace maps values returned by the existing `validateEnvironment` path, so it does not establish a second parser or validation system.

Providers request it with `ConfigType<typeof databaseConfig>` and `ConfigService.getOrThrow('database')`. Phase 5.2 added only typed settings and validation; Phase 5.4/5.5 consume them through the Prisma adapter and connection lifecycle.

## Environment variables

Defaults apply only when a variable is absent. Explicit empty or malformed values fail validation rather than falling back.

| Variable | Required | Default | Validation / meaning |
|---|---|---:|---|
| `DATABASE_URL` | Production only | Absent in development/test | PostgreSQL URL with host and database; credentials and port are optional. Never logged. |
| `TEST_DATABASE_URL` | Only when the explicit test helper is called | Absent | Separate PostgreSQL test URL. Never falls back to `DATABASE_URL`. |
| `DB_POOL_MAX` | No | `10` | Integer from 1 through 100; maximum client connections per process. |
| `DB_POOL_MIN` | No | `0` | Integer from 0 through 100 and no greater than max; protects existing idle clients from eviction but does not pre-create connections. |
| `DB_CONNECTION_TIMEOUT_MS` | No | `5000` | Integer from 1 through 120000; maps to node-postgres `connectionTimeoutMillis`. |
| `DB_IDLE_TIMEOUT_MS` | No | `30000` | Integer from 0 through 600000; `0` disables automatic idle-client eviction. |
| `DB_STATEMENT_TIMEOUT_MS` | No | `30000` | Integer from 1 through 600000; intended PostgreSQL `statement_timeout` in milliseconds. `0` is rejected to avoid silently disabling the limit. |
| `DB_SSL_MODE` | No | `disable` in development/test; `verify-full` in production | One of `disable`, `require`, `verify-full`. Production accepts only `verify-full`. |
| `DB_SSL_CA_PATH` | No | Absent | Optional path for a private trusted CA; allowed only with `verify-full`. File existence and contents are deferred to Phase 5.4. |
| `DB_APPLICATION_NAME` | No | `bakery-backend` | 1–63 UTF-8 bytes; no leading/trailing whitespace or control characters. |

| Lifecycle variable | Default | Validation / meaning |
|---|---:|---|
| `DB_CONNECT_MAX_ATTEMPTS` | `5` | Total attempts, including the initial one; integer from 1 through 10. |
| `DB_CONNECT_RETRY_INITIAL_DELAY_MS` | `1000` | Integer from 1 through 30000; initial exponential-backoff delay. |
| `DB_CONNECT_RETRY_MAX_DELAY_MS` | `8000` | Integer from 1 through 60000; must be at least the initial delay. |
| `DB_CONNECT_STARTUP_TIMEOUT_MS` | `45000` | Integer from 1 through 300000; must allow at least one configured connection timeout. |

These are initial infrastructure recommendations, not production capacity or latency guarantees. See the [retry policy](connection-retry-policy.md) for exact backoff and deadline behavior. Shutdown reuses `SHUTDOWN_TIMEOUT_MS`.

## Environment loading and precedence

The existing order remains authoritative: runtime process variables override local dotenv files (`override: false`). Development and test load their existing environment-specific files, followed by `.env.local` and `.env`; production ignores local environment files and must receive its settings from the runtime. No `.env` file is replaced or created by Phase 5.2.

`DATABASE_URL` is optional during database-independent development and ordinary tests. When runtime `NODE_ENV=production`, `AppModule` imports `DatabaseModule`; production fails before listening if configuration is absent or the startup connection policy fails. Production TLS defaults to `verify-full`; there is no production bypass. A database integration test must explicitly call `requireDatabaseTestUrl` with the typed config, which requires `NODE_ENV=test`, requires `TEST_DATABASE_URL`, and rejects a matching host/port/database target. Unit and ordinary E2E tests continue to run without PostgreSQL.

## Typed usage pattern for a later phase

```ts
import { ConfigService, type ConfigType } from '@nestjs/config';
import { databaseConfig } from './database.config.js';

const database = configService.getOrThrow<ConfigType<typeof databaseConfig>>(
  'database',
);
```

This illustrates configuration retrieval only. Phase 5.2 added no `DatabaseModule`, `PrismaService`, `Pool`, certificate loading, or connection lifecycle. Phase 5.4 consumes the same typed namespace through the `DatabaseModule` adapter provider; see [DatabaseModule](database-module.md).

## Prisma and driver boundary

Prisma 7's PostgreSQL adapter accepts a `pg.PoolConfig` or an existing `pg.Pool`. The Phase 5.4 adapter factory passes the validated URL, pool sizes, timeouts, application name, statement timeout, and one constructed SSL policy to `PrismaPg`. It does not also encode those settings as URL query parameters. Prisma's schema selection belongs to its adapter option / later schema configuration, not a `schema=public` query parameter passed through to node-postgres.

No Prisma schema or `prisma.config.ts` belongs to this phase. See the [Prisma integration plan](prisma-integration-plan.md) and [Phase 5.1 verification](phase-5.1-verification.md).
