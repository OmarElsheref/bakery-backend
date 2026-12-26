# Development, test, and shadow database lifecycle

## Development database

`bakery_dev` is the existing persistent database. Phase 5.6.3 did not rename, drop, truncate, recreate, or migrate it. Its existing cluster volume is still attached to `postgres-dev`. The runtime and migration URLs use different database logins on this one database: `bakery_app` for application queries and `bakery_migrator` for future development schema changes.

## Integration test database

`bakery_test` was created empty on the same PostgreSQL instance. `bakery_test_user` owns it and its local `public` schema. It contains no copied development rows, application tables, or seed data.

Future database integration setup must explicitly require `NODE_ENV=test` and `TEST_DATABASE_URL`. It must not fall back to `DATABASE_URL` or `MIGRATION_DATABASE_URL`. Before adding any cleanup mechanism, connect with that URL and verify `current_database() = 'bakery_test'`, `current_user = 'bakery_test_user'`, and the expected local server/endpoint. Abort if any identity is unknown. No cleanup, reset, truncation, fixture, or seed operation is part of this phase.

The existing unit and HTTP E2E suites do not require tables and remain database independent. A future test migration lifecycle can use the test database owner within that database. If a separate migration actor is needed, give it only the required `bakery_test` privileges; never grant it development access.

## Prisma shadow database

`bakery_shadow` was created empty and is owned by `bakery_shadow_user`. `prisma.config.ts` resolves its separate `SHADOW_DATABASE_URL` only for `migrate dev` and migration-based `migrate diff` commands. Test and runtime URLs are checked against it as separate targets.

Prisma uses a shadow database to replay existing migrations and compare the result with the development database. When a specific `shadowDatabaseUrl` is configured, Prisma soft-resets that database's schema before replay; this operation can remove its objects. Keep the shadow database dedicated and disposable. Never place test, development, or valuable data there. See [Prisma v7's shadow database lifecycle](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database).

The shadow role has database-local ownership and `public` schema DDL rights, but no `CREATEDB`, `CREATEROLE`, superuser, or cross-database access. The development migration role has `public` schema `CREATE` but no `CREATEDB`. Phase 5.6.4.1 independently confirmed the current role/schema grants and all eight forbidden cross-database denials. No migration exists and no `migrate dev` or shadow replay was run, so the role's end-to-end soft-reset/replay behavior remains **NOT_VERIFIED**.

The configured URL selection is not a complete Prisma CLI safety boundary: Prisma 7.10.1 supports selected `--url` overrides and a global `--config` option, which the current project resolver does not reject. A live identity preflight is also absent. Keep direct database CLI invocations blocked until a reviewed wrapper closes these gaps. See [database target safety](database-target-safety.md) and the [Phase 5.6.4.1 report](phase-5.6.4.1-verification.md).

## Commands

`npm.cmd run db:up`, `db:status`, `db:logs`, and `db:stop` target the one PostgreSQL container. There is no separate Compose test service or `db:test:*` service script. Stopping the service preserves the existing volume and all three logical databases. No command in this project resets or drops a database.
