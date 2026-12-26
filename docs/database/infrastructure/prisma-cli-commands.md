# Prisma CLI commands

## Available scripts

The package scripts use the locally installed Prisma CLI through Node rather than relying on the Windows `.bin` shim. This avoids command parsing of the workspace path, which contains an ampersand.

| Script | Command | Database URL required? |
|---|---|---|
| `npm.cmd run prisma:version` | `prisma --version` | No |
| `npm.cmd run prisma:format` | `prisma format` | No |
| `npm.cmd run prisma:validate` | `prisma validate` | No for this model-free schema |
| `npm.cmd run prisma:generate` | `prisma generate` | No for ordinary client generation |

All scripts use the local `prisma` 7.10.1 package. No destructive or migration script is added.

## Environment behavior

Prisma CLI loads files using the same order as the Nest configuration helper: development or test environment files, then `.env.local`, then `.env`; production loads no local files. Runtime-provided variables keep precedence. `.env.example` is never loaded as an implicit credential source.

When `NODE_ENV=test`, datasource operations require and use only `TEST_DATABASE_URL`. Development Prisma operations require and use only `MIGRATION_DATABASE_URL`; `DATABASE_URL` is used as a target identity check, never as a credential fallback. Prisma database commands are blocked in production by the Phase 5.6.3 local safety policy. `migrate dev` and migration-based `migrate diff` also require an explicit isolated `SHADOW_DATABASE_URL`. Error messages include the variable and rule without echoing URLs or credentials.

`migrate`, `db`, `studio`, and `generate --sql` are treated as database-dependent. They fail before Prisma proceeds if the operation-specific URL is missing, invalid, or targets the wrong logical database. The config derives CLI SSL parameters from `DB_SSL_MODE` and `DB_SSL_CA_PATH`; caller-supplied conflicting URL parameters remain rejected.

## Not provided

This phase does not add scripts for migration, reset, seed, introspection, database push, or production deployment. Do not use Prisma CLI operations that can alter or inspect a database without a separately authorized phase and an explicitly selected environment.

## References

- [Prisma config and optional environment variables](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
- [Phase 5.2 database configuration](database-configuration.md)
- [Migration workflow plan](migration-workflow-plan.md)
