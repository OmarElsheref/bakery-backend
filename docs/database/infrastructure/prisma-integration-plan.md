# Prisma integration plan

## Installed preparation

The repository now has pinned Prisma CLI 7.10.1, @prisma/client 7.10.1 and @prisma/adapter-pg 7.10.1. PostgreSQL uses pg 8.23.1 and @types/pg 8.23.1. Prisma 7 requires an adapter for a direct PostgreSQL connection and exposes an ESM client. The project already uses package type module and NodeNext TypeScript settings.

Phase 5.2 adds a validated typed configuration namespace that carries the connection URL, pool options, SSL mode/CA path, statement timeout, and application name. It constructs no `pg.Pool` or Prisma adapter and makes no network call.

## Phase 5.3 configuration design

Phase 5.3 added root `prisma.config.ts`, a model-free PostgreSQL foundation at `prisma/schema.prisma`, the `prisma/migrations/` placeholder, and a multi-file discovery path rooted at `prisma/`. Future domain schemas are added incrementally in files under `prisma/schema/` after their owner decisions are resolved. Prisma 7 requires the root schema file and migration directory to be siblings, so the root schema stays at `prisma/schema.prisma` rather than `prisma/schema/schema.prisma`.

The `prisma-client` generator targets ignored `src/generated/prisma/` output in ESM format. Prisma 7.10.1 validated the model-free schema and generated an empty client without connecting to PostgreSQL. The generated output compiled through the existing Nest build. No build generation hook is installed until a model-backed runtime consumer needs the client.

The CLI loads environment files through the same path helper as Nest, keeps process variables authoritative, uses `TEST_DATABASE_URL` only under `NODE_ENV=test`, and requires the correct URL for database-dependent CLI commands. It reuses the pure Phase 5.2 database validator and applies the configured SSL mode only to the CLI URL passed to Prisma; it does not bootstrap Nest or create an application pool.

Phase 5.4 implemented `DatabaseModule`, a generated-client-based `PrismaService`, and a private `PrismaPg` adapter provider. It maps typed pool/timeouts/SSL, loads an optional CA with sanitized failures, and relies on Prisma `$disconnect()` to dispose the adapter-owned pool. Phase 5.5 now imports the module in production, verifies a real connection before listening, applies bounded retry and failure classification, and coordinates shutdown after HTTP drain. Development and ordinary tests stay database independent unless they import the module. Transaction timeout policy remains Phase 5.8. See the [module guide](database-module.md), [adapter guide](postgresql-adapter.md), [lifecycle guide](connection-lifecycle.md), and [verification record](phase-5.5-verification.md).

## Phase 5.1 boundary

At the time of Phase 5.1, no `prisma.config.ts`, `schema.prisma`, business model, migration, seed, `DatabaseModule`, `PrismaService`, or generated client existed. Phase 5.3 subsequently added the CLI/schema foundation described above. Do not run `prisma init` automatically over the existing configuration.

