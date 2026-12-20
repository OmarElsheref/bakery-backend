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

For Prisma commands that use a datasource, `NODE_ENV=test` selects only `TEST_DATABASE_URL`; development and production select only `DATABASE_URL`. Test operations do not fall back to the development URL. The existing Phase 5.2 database validator checks supplied URL syntax, numeric settings, target separation, and production SSL policy without importing NestJS. Schema-only commands receive an empty datasource URL when no URL is configured.

For CLI database commands, the config derives `sslmode` from `DB_SSL_MODE` and, when supplied, `sslrootcert` from `DB_SSL_CA_PATH`. The user-provided URL is validated before these CLI-only parameters are added in memory. Production database commands require `DATABASE_URL` and `verify-full`. This does not change the Phase 5.2 runtime URL rules or construct a runtime TLS connection.

## Schema-only versus database commands

Schema formatting, validation, ordinary client generation, and version reporting do not require a database URL. Database commands (`migrate`, `db`, `studio`, and SQL generation) require the environment-specific URL and fail with a sanitized setting name when it is missing or invalid. No production URL is used as a fallback.

The CLI config itself makes no network call. Do not run migration, introspection, studio, reset, or database-push commands as part of this foundation phase.

## References

- [Prisma 7 config reference](https://www.prisma.io/docs/orm/v7/reference/prisma-config-reference)
- [Prisma 7 schema location and multi-file schemas](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/location)
- [Prisma 7 PostgreSQL connection URLs](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql)
- [Phase 5.2 database validation](database-validation.md)
