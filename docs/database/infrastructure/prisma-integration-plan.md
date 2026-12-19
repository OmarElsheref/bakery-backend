# Prisma integration plan

## Installed preparation

The repository now has pinned Prisma CLI 7.10.1, @prisma/client 7.10.1 and @prisma/adapter-pg 7.10.1. PostgreSQL uses pg 8.23.1 and @types/pg 8.23.1. Prisma 7 requires an adapter for a direct PostgreSQL connection and exposes an ESM client. The project already uses package type module and NodeNext TypeScript settings.

Phase 5.2 adds a validated typed configuration namespace that carries the connection URL, pool options, SSL mode/CA path, statement timeout, and application name. It constructs no `pg.Pool` or Prisma adapter and makes no network call.

## Later configuration design

Phase 5.3 should decide and document:

- Prisma 7's prisma-client generator with an explicit generated output path.
- Whether the project keeps one schema file or enables multi-file schema organization supported by the selected CLI.
- The future prisma.config.ts location and migration/schema paths.
- How the generated client is built and imported from NestJS.
- Which environment-loading mechanism supplies DATABASE_URL to Prisma CLI without making DB settings mandatory to the current Nest bootstrap.
- How generated files are excluded or regenerated in CI.
- How schema validation and generated-client type checking will run after an approved schema exists.

Phase 5.4 should construct the `pg` pool / `PrismaPg` adapter from this typed configuration, map SSL mode and load an optional trusted CA, attach safe connection error handling, and implement shutdown disposal. Phase 5.8 owns transaction timeout policy. These operations are not implemented in Phase 5.2.

Official Prisma 7 guidance puts the connection URL in prisma.config.ts and uses a driver adapter when constructing PrismaClient. Confirm syntax against the installed CLI's matching 7.10.1 docs at Phase 5.3. The exact Prisma configuration and schema organization belong to Phase 5.3.

## Phase 5.1 boundary

No prisma.config.ts, schema.prisma, business model, migration, seed, DatabaseModule, PrismaService or generated client is created here. The CLI version check succeeded, but a Prisma schema command is not applicable because no schema exists. Do not run prisma init automatically.

