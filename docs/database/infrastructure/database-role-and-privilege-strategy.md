# Local database role and privilege strategy

## Role privileges

All four application-facing roles are login roles with `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, `NOINHERIT`, `NOREPLICATION`, and `NOBYPASSRLS`. Catalog inspection found no role memberships involving them.

| Role | Purpose | `bakery_dev` | `bakery_test` | `bakery_shadow` | Superuser / CREATEDB / CREATEROLE |
|---|---|---:|---:|---:|---|
| `bakery_dev_user` | Existing local provisioning/bootstrap owner | Owner and preserved access | No grant | No grant | **Yes**; existing account, unchanged |
| `bakery_app` | Nest runtime | CONNECT | Denied | Denied | No |
| `bakery_migrator` | Development Prisma CLI | CONNECT | Denied | Denied | No |
| `bakery_test_user` | Integration test lifecycle | Denied | Database owner | Denied | No |
| `bakery_shadow_user` | Explicit Prisma shadow URL | Denied | Denied | Database owner | No |

The owner on `bakery_dev` remains `bakery_dev_user`. The two newly created databases are owned by their isolated test and shadow roles. No unrelated PostgreSQL roles, cluster settings, or service accounts were modified.

## Schema privileges

| Database / role | `USAGE` on `public` | `CREATE` on `public` | Ownership / future privileges |
|---|---:|---:|---|
| `bakery_dev` / `bakery_app` | Yes | No | Default privileges grant future table `SELECT, INSERT, UPDATE, DELETE`, and future sequence `USAGE, SELECT`, for objects created by `bakery_migrator` |
| `bakery_dev` / `bakery_migrator` | Yes | Yes | Can create and manage its own migration-created objects; no database ownership or cluster role privileges |
| `bakery_test` / `bakery_test_user` | Yes | Yes | Database owner; PostgreSQL 18 `pg_database_owner` grants control of its local `public` schema |
| `bakery_shadow` / `bakery_shadow_user` | Yes | Yes | Database owner; PostgreSQL 18 `pg_database_owner` grants control of its local `public` schema |
| Any role through `PUBLIC` | No | No | Database `CONNECT`/`TEMPORARY` and public-schema grants were revoked on the three project databases |

No application tables or sequences exist, so current DML privileges are not applicable. The default ACLs for future objects were verified in `pg_default_acl`; no placeholder table was created to test grants.

## Prisma boundary

Prisma CLI development commands use `MIGRATION_DATABASE_URL`, never the runtime login. `prisma.config.ts` adds `SHADOW_DATABASE_URL` only for commands that need a shadow database. With an explicit shadow database URL, Prisma's documented lifecycle soft-resets the shadow database's schema instead of dropping the database ([Prisma v7 shadow database lifecycle](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)). The shadow login therefore owns only `bakery_shadow`; it has no development or test access and no cluster-wide `CREATEDB` privilege.

The default automatically-created Prisma shadow database requires the datasource login to have PostgreSQL `CREATEDB` according to Prisma documentation ([shadow database user permissions](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database#shadow-database-user-permissions)). The project does not grant that privilege. Any future change that removes the explicit shadow URL or selects a different Prisma lifecycle must re-evaluate privileges before use. `prisma migrate dev` was not run in Phase 5.6.3, so end-to-end migration replay rights remain unverified and migration execution remains blocked.

For an integration test runner that later needs a separate migration actor, create a dedicated test-migration login in a separately reviewed change. Do not grant test roles development access for convenience. The present `bakery_test_user` owns only the isolated test database and is suitable for its future disposable schema lifecycle.
