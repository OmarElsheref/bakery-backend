# Prisma Client generation

## Generator configuration

The root `prisma/schema.prisma` uses Prisma 7's `prisma-client` generator:

```prisma
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "esm"
}
```

The output path is relative to `prisma/schema.prisma`, so generated TypeScript is placed in `src/generated/prisma/`. The generator emits ESM-compatible modules that fit the existing `package.json` module type and TypeScript NodeNext configuration. No optional generator flags beyond the explicit output and module format are set.

## Generation lifecycle

Run `npm.cmd run prisma:generate` after a schema or generator change. Generated code is reproducible and must not be edited by hand. `.gitignore` already excludes `src/generated/prisma/`; `.prettierignore` and the lint script also exclude generated output while keeping handwritten source checks unchanged.

Phase 5.3 generation succeeded with no models in the foundation schema. Prisma produced eight generated TypeScript files and no model delegates. The output was compiled by the Nest build into `dist/generated/prisma/`. This is an empty client foundation, not a business model or database table.

The generated folder is intentionally absent from version control. Once application code imports a model-backed client, CI and clean builds must run `prisma:generate` before TypeScript compilation and retain `dist/generated/prisma/` in runtime artifacts. A prebuild hook is deferred until an approved model and runtime consumer exist; current builds do not import generated code and remain independent of PostgreSQL.

## Empty-schema behavior

With Prisma CLI 7.10.1, `prisma validate` and `prisma generate` both succeed with the generator and PostgreSQL datasource blocks and no models. No fake `User`, `Product`, or placeholder table is needed. If later Prisma versions change this behavior, preserve the model-free schema and document the blocker rather than adding a meaningless business entity.

## References

- [Prisma 7 client generation](https://www.prisma.io/docs/orm/v7/prisma-client/setup-and-configuration/generating-prisma-client)
- [Prisma 7 generator options](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/generators)
- [Build integration](prisma-build-integration.md)
