# Phase 5.6.3 verification - database target isolation

**Date:** 2026-12-26  
**Status:** **COMPLETE for approved local database provisioning, access isolation, configuration, and documentation.** The existing development database and volume were preserved. The separate Prisma shadow replay has not been run; migrations remain blocked by the schema gate and separate authorization.

## Result

The existing PostgreSQL 18.7 Docker instance now contains `bakery_dev`, `bakery_test`, and `bakery_shadow`. One healthy `postgres-dev` container, the existing `bakery-backend_postgres-dev-data` volume, and its loopback port `127.0.0.1:5434` remain in use. No new container or volume was created, and the database service was not restarted for provisioning.

Four independent login roles were created with strong random local passwords stored only in ignored `.env` connection URLs. The existing `bakery_dev_user` owner/bootstrap role and password were preserved. PostgreSQL catalogs show zero memberships for the four new roles. Each positive URL returned the expected database and user, `SELECT 1 = 1`, PostgreSQL 18, and native UUID version 7.

## Environment identity

| Check | Result |
|---|---|
| Docker service / container | `postgres-dev` / `bakery-backend-postgres-dev-1`, running and healthy |
| Image and PostgreSQL | `postgres:18.7-bookworm`; PostgreSQL `18.7` |
| Host binding | `127.0.0.1:5434` to container port `5432` |
| Existing volume | `bakery-backend_postgres-dev-data` remains mounted at `/var/lib/postgresql` |
| Project volumes | Exactly the existing development volume; no new test or shadow Docker volume |
| Database names | `bakery_dev`, `bakery_test`, `bakery_shadow` |
| Database owners | `bakery_dev_user`, `bakery_test_user`, `bakery_shadow_user` respectively |
| Existing development target | Preserved; no rename, drop, truncate, reset, application-object change, or migration. Only the approved database and schema ACLs were updated. |
| Application relations | Zero public relations in each database; no `_prisma_migrations` table in any target |

The pre-provisioning Phase 5.6.2 inspection found zero application relations in `bakery_dev`. The post-provisioning catalog check found zero in all three databases. No business rows were read, copied, created, or deleted.

## Role privilege matrix

| Role | Purpose | `bakery_dev` | `bakery_test` | `bakery_shadow` | SUPERUSER / CREATEDB / CREATEROLE |
|---|---|---:|---:|---:|---|
| `bakery_dev_user` | Existing local bootstrap/admin | Owner; retained access | Superuser bypass only | Superuser bypass only | **Yes**, existing role; unchanged |
| `bakery_app` | Runtime | CONNECT | Denied | Denied | No |
| `bakery_migrator` | Development Prisma CLI | CONNECT | Denied | Denied | No |
| `bakery_test_user` | Integration tests | Denied | Owner | Denied | No |
| `bakery_shadow_user` | Prisma shadow | Denied | Denied | Owner | No |
| `PUBLIC` | Default shared grant | CONNECT revoked | CONNECT revoked | CONNECT revoked | Not applicable |

`TEMPORARY` was also revoked from `PUBLIC` in all three databases. The superuser's effective cross-database access is an existing administrator capability, not a grant added for an application-facing role.

## Schema privilege matrix

| Target and login | `USAGE` on `public` | `CREATE` on `public` | Current table/sequence privileges |
|---|---:|---:|---|
| `bakery_dev` / `bakery_app` | Yes | No | None; no application objects exist |
| `bakery_dev` / `bakery_migrator` | Yes | Yes | Owns future migration-created objects |
| `bakery_test` / `bakery_test_user` | Yes | Yes | Database owner through PostgreSQL 18 `pg_database_owner` |
| `bakery_shadow` / `bakery_shadow_user` | Yes | Yes | Database owner through PostgreSQL 18 `pg_database_owner` |
| All project DBs / `PUBLIC` | No schema grant | No schema grant | No default access |

Future objects created by `bakery_migrator` in `bakery_dev.public` have default table grants `SELECT, INSERT, UPDATE, DELETE` and sequence grants `USAGE, SELECT` for `bakery_app`. The `pg_default_acl` catalog confirms both defaults. No placeholder table was created to test them.

## Live connection and isolation matrix

Every positive connection also returned the expected login and server identity. Every negative connection failed with PostgreSQL SQLSTATE `42501` (permission denied), not an authentication or network error.

| Login | `bakery_dev` | `bakery_test` | `bakery_shadow` |
|---|---:|---:|---:|
| `bakery_app` | **PASS** | **DENIED (42501)** | **DENIED (42501)** |
| `bakery_migrator` | **PASS** | **DENIED (42501)** | **DENIED (42501)** |
| `bakery_test_user` | **DENIED (42501)** | **PASS** | **DENIED (42501)** |
| `bakery_shadow_user` | **DENIED (42501)** | **DENIED (42501)** | **PASS** |

All four positive roles passed `SELECT current_database()`, `SELECT current_user`, `SELECT 1`, `version()`, and `uuid_extract_version(uuidv7()) = 7`. Catalog inspection confirmed all four new roles have `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, `NOINHERIT`, and no role memberships.

## Environment and Prisma configuration

| Variable | Local responsibility |
|---|---|
| `DATABASE_URL` | `bakery_app` on `bakery_dev`, Nest runtime |
| `MIGRATION_DATABASE_URL` | `bakery_migrator` on `bakery_dev`, development Prisma commands |
| `TEST_DATABASE_URL` | `bakery_test_user` on `bakery_test`, explicit test environment only |
| `SHADOW_DATABASE_URL` | `bakery_shadow_user` on `bakery_shadow`, shadow-required Prisma commands |

All four credential-bearing URLs remain in the ignored `.env`. New role passwords are independent, random, and not printed or recorded in tracked files. The `.env.example` connection URLs contain placeholders only. `POSTGRES_PASSWORD` remains the prior bootstrap setting and does not rotate an initialized database role.

Prisma CLI, client, and adapter remain **7.10.1**. `prisma.config.ts` uses the migration URL for development CLI operations, the test URL only under `NODE_ENV=test`, and passes an explicit shadow URL only for `migrate dev` and migration-based `migrate diff`. The actual resolver selected the expected development migration and shadow identities. `prisma validate` passed without opening a database connection. No migration, reset, introspection, `db push`, or schema-changing Prisma command was run.

Prisma documents that a configured shadow URL is soft-reset at the schema level rather than dropping the dedicated database, while automatically created PostgreSQL shadow databases require `CREATEDB`. The configured shadow login owns its dedicated shadow database and schema. Because running migration replay was outside this phase, the actual end-to-end Prisma replay permission check remains blocked and must be verified in a future separately authorized disposable migration workflow before migration readiness is claimed. No `CREATEDB` privilege was granted to the migration or shadow role.

## Database target safety

The typed validator checks strict PostgreSQL URL syntax and compares normalized host, effective port, and database name. It ignores URL credentials and schema/query differences for identity, normalizes local loopback aliases and default port 5432, and requires the runtime and migration URLs to identify the same development database through distinct logins. It requires `bakery_test` and `bakery_shadow` for their respective operations and rejects cross-target collisions. No test or migration operation can fall back to runtime credentials or a production URL; Prisma database commands are blocked in production under this local policy.

Safety tests cover missing URLs, invalid URLs, host aliases, default ports, different credentials and schema parameters, test/development and shadow/test collisions, migration target identity, test environment selection, production blocking, and credential redaction.

## Checks

| Check | Result |
|---|---|
| Docker container, health, same volume, loopback mapping | **PASSED**; read-only inspection |
| Compose configuration | **PASSED**; `docker compose config --quiet` |
| Database/role/schema ACL inspection | **PASSED**; read-only PostgreSQL catalogs |
| Positive role connectivity and UUID v7 | **PASSED** for runtime, migration, test, and shadow URLs |
| Negative cross-database connectivity | **PASSED**; 8 denied attempts returned `42501` |
| Prisma version and schema validation | **PASSED**; 7.10.1 and model-free schema valid |
| `npm.cmd run build` | **PASSED** |
| `npm.cmd run lint` | **PASSED** |
| `npm.cmd test -- --maxWorkers=1 --no-file-parallelism` | **PASSED**; 35 files, 486 tests |
| `npm.cmd run test:e2e -- --maxWorkers=1 --no-file-parallelism` | **PASSED**; 10 files, 86 tests |
| Prisma shadow replay / migration | **NOT RUN / BLOCKED** by scope restrictions; no schema or migration created |

The ordinary Docker CLI continues to emit an access-denied warning while reading the user's Docker CLI config. It did not block `docker compose config --quiet`, PostgreSQL host connections, or the approved read-only Docker Engine inspection. No Windows, WSL, Docker config, or service permission was changed.

## Credential and readiness findings

The old `bakery_dev_user` initialization password still matches the local template placeholder and that existing role remains a superuser. It was not rotated. The application-facing logins are strong and restricted, but this local bootstrap credential remains a hardening issue; this cluster is not a production credential baseline. See the [local rotation plan](local-database-credential-rotation.md).

Database target provisioning and connection isolation are verified. Foundation schema readiness remains conditional on the outstanding field/status/default/constraint decisions in the [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md). Migration generation and execution remain blocked by those decisions, migration replay verification, recovery planning, and separate authorization.

## Files

### Added

- `docs/database/infrastructure/database-role-and-privilege-strategy.md`
- `docs/database/infrastructure/development-test-shadow-databases.md`
- `docs/database/infrastructure/database-target-safety.md`
- `docs/database/infrastructure/local-database-credential-rotation.md`
- `docs/database/infrastructure/phase-5.6.3-verification.md`

### Updated

- `.env.example`, `compose.yaml`, `package.json`, `README.md`
- `prisma.config.ts`
- `src/config/database.validation.ts` and focused config tests
- `src/config/database.config.ts`, `src/config/configuration.interface.ts`, and affected database tests
- Logging redaction configuration and test
- Database infrastructure guides, database/roadmap indexes, Phase 5.6 verification, handoff, and remaining blockers

## Scope confirmation

No Prisma model or migration file was created or executed. No application table, seed, fixture, database reset, database drop, truncation, data copy, Docker volume removal, production connection, Windows PostgreSQL service change, or Screw project resource change occurred. No Git or GitHub command was run. Work stops at Phase 5.6.3; Phase 5.6.4 was not started.
