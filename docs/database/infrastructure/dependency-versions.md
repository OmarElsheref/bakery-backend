# Selected dependency versions and compatibility evidence

**Selection date:** 2026-12-18. These versions apply to the local development preparation only. They do not select production hosting or runtime operations.

## Observed and selected versions

| Component | Version | Role |
|---|---:|---|
| Node.js | 24.21.0 | Installed workspace runtime; Node 24 is an LTS line. |
| npm | 11.19.0 | Existing package manager; lockfile remains package-lock.json. |
| NestJS common/core/platform-express | 12.6.3 | Existing HTTP framework and adapter. |
| Nest CLI | 12.0.15 | Existing build tooling. |
| TypeScript | 6.0.3 | Existing strict TypeScript compiler. |
| Module system | ESM, NodeNext | Existing package.json type and tsconfig; no migration was needed. |
| Vitest / Vite | 4.1.12 / 8.4.0 | Existing test tooling. |
| PostgreSQL image | postgres:18.7-bookworm | Pinned official local development and test image. |
| prisma | 7.10.1 | Development CLI. |
| @prisma/client | 7.10.1 | Runtime client package. |
| @prisma/adapter-pg | 7.10.1 | PostgreSQL driver adapter aligned to Prisma. |
| pg | 8.23.1 | node-postgres driver. |
| @types/pg | 8.23.1 | TypeScript declarations for pg. |

The Prisma CLI reports Prisma 7.10.1, @prisma/client 7.10.1, Node.js 24.21.0 and TypeScript 6.0.3. The exact packages are pinned in package.json and package-lock.json. Prisma client, CLI, and adapter use the same Prisma release; pg and @types/pg use matching 8.23.1 versions.

## Compatibility assessment

| Pair | Evidence and assessment | Verification limit |
|---|---|---|
| Node 24.21 / Prisma 7 | Meets Prisma 7's Node 24.0+ minimum and uses an LTS Node line. | Local Prisma CLI version command passed. |
| TypeScript 6.0.3 / Prisma 7 | Above Prisma 7's documented TypeScript 5.4 minimum. The existing project already builds with TypeScript 6. | A generated-client compile was not run; generation is outside Phase 5.1. |
| PostgreSQL 18.7 / Prisma 7 | PostgreSQL 18 is listed in Prisma 7's supported database versions. | No server was available, so actual connection/version check is pending. |
| Adapter / Prisma Client | prisma, @prisma/client and @prisma/adapter-pg are all 7.10.1. Prisma 7 direct PostgreSQL connections use a driver adapter. | No Prisma Client construction is implemented in this phase. |
| pg / adapter | @prisma/adapter-pg is Prisma's adapter for node-postgres; pg and @types/pg are both 8.23.1. | Adapter connection has not been attempted. |
| NestJS / Node / ESM | Existing NestJS 12 application uses NodeNext ESM and Node 24.21. Its build is checked after installation. | No database module/provider was added. |
| Vitest / packages | Existing Vitest config and scripts are preserved. | No DB integration test suite is added. |

## Why Prisma 7

Prisma's current release-status documentation identifies Prisma 8 as a release candidate and Prisma 7 as the supported stable line. The project brief prefers stable Prisma 7 when compatible. Prisma 7.10.1 is therefore pinned rather than following the moving npm latest tag. The existing ESM package format and NodeNext TypeScript configuration already match Prisma 7's ESM direction.

## Official references

- [Prisma 7 system requirements](https://www.prisma.io/docs/orm/v7/reference/system-requirements)
- [Prisma 7 supported database versions](https://www.prisma.io/docs/orm/v7/reference/supported-databases)
- [Prisma 7 driver adapters](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/database-drivers)
- [Prisma release status](https://www.prisma.io/docs/orm/release-status)
- [Prisma CLI 7.10.1 on npm](https://www.npmjs.com/package/prisma/v/7.10.1)
- [Prisma Client 7.10.1 on npm](https://www.npmjs.com/package/@prisma/client/v/7.10.1)
- [PostgreSQL adapter 7.10.1 on npm](https://www.npmjs.com/package/@prisma/adapter-pg/v/7.10.1)
- [pg 8.23.1 on npm](https://www.npmjs.com/package/pg/v/8.23.1)
- [@types/pg 8.23.1 on npm](https://www.npmjs.com/package/@types/pg/v/8.23.1)
- [Node.js release status](https://nodejs.org/en/about/previous-releases)
- [PostgreSQL 18.7 release](https://www.postgresql.org/about/news/postgresql-187-1712-1616-1520-1425-and-19-rc-2-released-3442/)
- [Official PostgreSQL 18.7 Bookworm image tag](https://hub.docker.com/layers/library/postgres/18.7-bookworm/images/sha256-a197bcc7150b0a7e35796ef0c110693cba6edd41e92b564cc50b976f17532423)

