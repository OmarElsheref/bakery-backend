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

When `NODE_ENV=test`, datasource operations require and use `TEST_DATABASE_URL`; `DATABASE_URL` is never used as a fallback. Other environments use `DATABASE_URL`. The Phase 5.2 URL parser rejects invalid input and checks that configured test and development targets differ. Error messages include the variable and rule without echoing its URL.

`migrate`, `db`, `studio`, and `generate --sql` are treated as database-dependent. They fail before Prisma proceeds if the correct URL is missing, invalid, or violates the production `verify-full` policy. The config derives CLI SSL parameters from `DB_SSL_MODE` and `DB_SSL_CA_PATH`; caller-supplied conflicting URL parameters remain rejected.

## Not provided

This phase does not add scripts for migration, reset, seed, introspection, database push, or production deployment. Do not use Prisma CLI operations that can alter or inspect a database without a separately authorized phase and an explicitly selected environment.

## References

- [Prisma config and optional environment variables](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
- [Phase 5.2 database configuration](database-configuration.md)
- [Migration workflow plan](migration-workflow-plan.md)
