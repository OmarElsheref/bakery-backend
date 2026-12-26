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

When `NODE_ENV=test`, the project config selects only `TEST_DATABASE_URL`. Development Prisma operations select `MIGRATION_DATABASE_URL`; `DATABASE_URL` is used as a configured target identity check, never as a credential fallback. Prisma database commands are blocked in production when this project config is loaded. `migrate dev` and migration-based `migrate diff` also receive an explicit `SHADOW_DATABASE_URL`. Error messages from the project validator include the variable and rule without echoing URLs or credentials.

`migrate`, `db`, `studio`, and `generate --sql` are treated as database-dependent by the project config. For those invocations, it checks the operation-specific URL for missing/invalid/wrong configured targets and derives CLI SSL parameters from `DB_SSL_MODE` and `DB_SSL_CA_PATH`; configured conflicting URL parameters are rejected.

**Important limit:** The installed Prisma 7.10.1 CLI supports a `--url` override for selected commands including `migrate dev`, `db pull`, and `db push`. Its global `--config` option can load a different config. The project resolver neither rejects those overrides nor controls a different config; it also does not verify live database identity before Prisma connects. Therefore the checks above do **not** protect every direct CLI invocation. Do not run a database command until a reviewed wrapper rejects overrides and verifies the connected server/database/user. See the [Phase 5.6.4.1 assessment](phase-5.6.4.1-verification.md).

## Not provided

This phase does not add scripts for migration, reset, seed, introspection, database push, or production deployment. Do not use Prisma CLI operations that can alter or inspect a database without a separately authorized phase and an explicitly selected environment.

## References

- [Prisma config and optional environment variables](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
- [Phase 5.2 database configuration](database-configuration.md)
- [Migration workflow plan](migration-workflow-plan.md)
