# Prisma CLI configuration

## Version and compatibility

The installed Prisma CLI, `@prisma/client`, and `@prisma/adapter-pg` are all 7.10.1. The PostgreSQL driver is `pg` 8.23.1. The workspace runs Node.js 24.21.0, TypeScript 6.0.3, NestJS 12.6.3, ESM, and NodeNext module resolution. Prisma 7 supports Node 24 and TypeScript 5.4 or newer; no Prisma or application module upgrade was needed.

Prisma 7 keeps CLI connection details in the project-root `prisma.config.ts`. The schema declares the PostgreSQL provider but does not contain a URL. Prisma CLI configuration is separate from NestJS dependency injection and does not import or bootstrap the app.

## Paths

`prisma.config.ts` explicitly points to the `prisma/` schema directory and `prisma/migrations/`. Both paths are relative to the project-root config. The root `prisma/schema.prisma` contains the canonical generator and datasource blocks. Future domain fragments belong in `.prisma` files alongside it or in `prisma/schema/`.

Prisma 7 requires the schema file with the generator/datasource blocks and the migrations directory to be siblings. Therefore the repository uses `prisma/schema.prisma` plus `prisma/migrations/`, rather than nesting the root schema one level below migrations. The schema setting points to the directory so Prisma loads the multi-file schema when domain files are added.

## Environment loading and selection

The CLI config loads dotenv files using the same `getEnvironmentFilePaths` helper as NestJS:

| Environment | File order |
|---|---|
| Development | `.env.development.local`, `.env.development`, `.env.local`, `.env` |
| Test | `.env.test.local`, `.env.test`, `.env.local`, `.env` |
| Production | No local files |

`dotenv` uses `override: false`: values already supplied by the process win, and the first existing file in the list wins. `.env.example` is documentation and is not loaded automatically. The config never writes environment files.

For Prisma commands that use a datasource, `NODE_ENV=test` selects only `TEST_DATABASE_URL`; development selects only `MIGRATION_DATABASE_URL`. There is no fallback from test to runtime/migration, from migration to runtime, or from migration to a production URL. `SHADOW_DATABASE_URL` is passed only to `migrate dev` and migration-based `migrate diff`. The existing typed validator checks URL syntax, normalized target identity, distinct migration credentials, and target separation without importing NestJS. Schema-only commands need no database URL.

For CLI database commands, the config derives `sslmode` from `DB_SSL_MODE` and, when supplied, `sslrootcert` from `DB_SSL_CA_PATH`. The user-provided URL is validated before these CLI-only parameters are added in memory. Prisma database commands are blocked in production by the current local safety policy. This does not change the application runtime URL rules or construct a runtime TLS connection.

### Invocation safety limitation (Phase 5.6.4.1)

These target checks apply only when Prisma loads this project's `prisma.config.ts` and no datasource override replaces its URL. The installed Prisma 7.10.1 CLI supports `--url` on selected commands such as `migrate dev`, `db pull`, and `db push`; it also has a global `--config` option that can select another config file. The current resolver does not reject either option. Setting `NODE_ENV=development` and supplying a different URL, or selecting another config, can therefore bypass this project's configured target check. The config also does not query `current_database()`, `current_user`, or server identity on the actual Prisma connection before the command proceeds.

Do not use direct Prisma database commands until an authorized invocation wrapper rejects datasource/config overrides and performs a live identity preflight. The normal runtime/test URL-selection helpers still enforce their configured environment rules; this note concerns the Prisma CLI command path. See the [current Phase 5.6.4.1 assessment](phase-5.6.4.1-verification.md).

## Schema-only versus database commands

Schema formatting, validation, ordinary client generation, and version reporting do not require a database URL. Database commands (`migrate`, `db`, `studio`, and SQL generation) require their operation-specific URL and fail with a sanitized setting name when it is missing or invalid. `migrate dev` and migration-based `migrate diff` also require a distinct, named shadow target. No production URL is used as a fallback.

The CLI config itself makes no network call. During this foundation phase, do not run migration, introspection, studio, reset, or database-push commands. The existing configured URL validation is not sufficient protection for direct CLI calls until the invocation-safety gap above is resolved.

## References

- [Prisma 7 config reference](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
- [Prisma 7 schema location and multi-file schemas](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/location)
- [Prisma 7 PostgreSQL connection URLs](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)
- [Phase 5.2 database validation](database-validation.md)
- [Development, test, and shadow lifecycle](development-test-shadow-databases.md)
