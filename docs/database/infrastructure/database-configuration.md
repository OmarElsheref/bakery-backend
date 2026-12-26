# Typed database configuration

## Architecture

Phase 5.2 adds one `database` namespace with NestJS `registerAs`. It is included in the existing global `ConfigModule.forRoot(...)` registration; `ConfigModule.forRoot` is still called once. The namespace maps values returned by the existing `validateEnvironment` path, so it does not establish a second parser or validation system.

Providers request it with `ConfigType<typeof databaseConfig>` and `ConfigService.getOrThrow('database')`. Phase 5.2 added only typed settings and validation; Phase 5.4/5.5 consume them through the Prisma adapter and connection lifecycle.

## Environment variables

Defaults apply only when a variable is absent. Explicit empty or malformed values fail validation rather than falling back.

| Variable | Required | Default | Validation / meaning |
|---|---|---:|---|
| `DATABASE_URL` | Production runtime; optional for database-independent development/tests | Absent in development/test | Application runtime PostgreSQL URL. The local app login targets `bakery_dev`; never used as a Prisma migration fallback. Never logged. |
| `MIGRATION_DATABASE_URL` | Development Prisma database commands only | Absent | Separate explicit login on the same `bakery_dev` target as `DATABASE_URL`. No production fallback. |
| `TEST_DATABASE_URL` | Explicit test database operation only | Absent | Must identify `bakery_test`; only selected under `NODE_ENV=test`. Never falls back to runtime or migration URLs. |
| `SHADOW_DATABASE_URL` | Prisma commands that require a shadow database | Absent | Must identify the dedicated `bakery_shadow`; never the development or test target. |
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

The existing order remains authoritative: runtime process variables override local dotenv files (`override: false`). Development and test load their existing environment-specific files, followed by `.env.local` and `.env`; production ignores local environment files and must receive its settings from the runtime. Phase 5.6.3 configured all four local database URLs in the ignored `.env`; actual credentials are not documented or checked in.

`DATABASE_URL` remains optional during database-independent development and ordinary tests. In production, `AppModule` imports `DatabaseModule`; startup fails before listening if its runtime URL or connection policy is invalid. Production TLS defaults to `verify-full`. A database integration test must explicitly call `requireDatabaseTestUrl`, which requires `NODE_ENV=test` and the dedicated `bakery_test` URL. Development migration operations require both the runtime target identity and a distinct migration login; Prisma uses only `MIGRATION_DATABASE_URL` as its connection. Shadow operations additionally require and compare `SHADOW_DATABASE_URL`. Prisma database operations are blocked under `NODE_ENV=production` by the local phase safety policy. Unit and ordinary E2E tests continue to run without PostgreSQL.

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

Prisma 7 CLI target selection is documented in [Prisma CLI configuration](prisma-configuration.md). The existing multi-file schema location and generated-client output remain unchanged.
