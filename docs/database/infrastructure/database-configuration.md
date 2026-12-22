# Typed database configuration

## Architecture

Phase 5.2 adds one `database` namespace with NestJS `registerAs`. It is included in the existing global `ConfigModule.forRoot(...)` registration; `ConfigModule.forRoot` is still called once. The namespace maps values returned by the existing `validateEnvironment` path, so it does not establish a second parser or validation system.

Future providers can request it with `ConfigType<typeof databaseConfig>` and `ConfigService.getOrThrow('database')`. No database service or consumer is registered in this phase. The values describe a future `pg` pool / Prisma PostgreSQL adapter; they do not create a pool, read a certificate, or contact PostgreSQL.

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

The values are initial infrastructure recommendations, not production capacity or latency guarantees. See [pool and timeout semantics](connection-pool.md), [SSL policy](database-ssl.md), and [URL validation](database-validation.md).

## Environment loading and precedence

The existing order remains authoritative: runtime process variables override local dotenv files (`override: false`). Development and test load their existing environment-specific files, followed by `.env.local` and `.env`; production ignores local environment files and must receive its settings from the runtime. No `.env` file is replaced or created by Phase 5.2.

`DATABASE_URL` is optional while the current application has no database consumer in development and ordinary tests. Production configuration fails before HTTP startup if it is absent, and production TLS defaults to `verify-full`; there is no production bypass. A database integration test must explicitly call `requireDatabaseTestUrl` with the typed config, which requires `NODE_ENV=test`, requires `TEST_DATABASE_URL`, and rejects a matching host/port/database target. Unit and E2E tests continue to run without PostgreSQL.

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
