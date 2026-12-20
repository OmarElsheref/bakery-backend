# Prisma build integration

## Current build behavior

The application is ESM (`package.json` has `"type": "module"`) and uses TypeScript `NodeNext` module and resolution settings. Prisma's generator is explicitly ESM and emits TypeScript under `src/generated/prisma/`.

Nest's build uses `tsconfig.build.json`, whose source root is `src/`; generated client files under that directory compile with the rest of the application. In Phase 5.3, the generated client compiled successfully to `dist/generated/prisma/`. `prisma.config.ts` stays at the repository root and is not included in the Nest runtime build.

Vitest discovers handwritten `*.spec.ts` files only. Tests do not depend on generated Prisma internals or a live database. Oxlint and Prettier ignore only the generated Prisma output; handwritten source and test files keep the existing rules.

## Generation order

No prebuild hook is installed. There is no Prisma runtime consumer yet, so a clean checkout can build without ignored generated files. When an approved model and application import are introduced, make Prisma generation an explicit CI/build prerequisite before TypeScript compilation, then verify the emitted `dist/generated/prisma/` directory is included in the runtime artifact. Avoid recursive `prebuild`/`generate` hooks and repeated generation.

## Verification evidence

The current `npm.cmd run build` completed while the empty model-free client output existed. No app code imports it, and the build did not start PostgreSQL or require a database URL.
