# Local database configuration

## Current state

The existing `postgres-dev` PostgreSQL 18.7 service remains healthy on loopback `127.0.0.1:5434` and uses the same persistent volume verified in Phase 5.6.2. Phase 5.6.3 added `bakery_test` and `bakery_shadow` to that instance without stopping or restarting the service. The existing `bakery_dev` database was preserved.

The ignored local `.env` now has four credential-bearing URLs: runtime, migration, test, and shadow. Each new role has an independently generated password. No complete URLs or passwords are recorded in documentation. The `.env.example` values are placeholders only.

## Runtime, tests, and Prisma

Nest runtime uses `DATABASE_URL` (`bakery_app` on `bakery_dev`). Development Prisma database commands use `MIGRATION_DATABASE_URL` (`bakery_migrator` on the same database); they never fall back to runtime credentials. Database integration tests use only `TEST_DATABASE_URL` in test mode. Shadow-required Prisma commands receive `SHADOW_DATABASE_URL` only after the config checks the dedicated target.

Application startup remains database-independent in development and ordinary tests. Production application startup still requires the runtime `DATABASE_URL` and verified TLS. Prisma database commands are blocked under production `NODE_ENV` by this phase's local safety policy.

The Compose test profile and `db:test:*` scripts were removed because the test database now shares the existing verified local cluster. The single service's `db:up`, `db:status`, `db:logs`, and `db:stop` scripts do not reset any database or volume.

## Credential note

The existing `bakery_dev_user` remains an administrative superuser with the old placeholder password and unchanged ownership of `bakery_dev`. The new application-facing logins do not use it. See the [credential rotation plan](local-database-credential-rotation.md) before changing that existing credential.
