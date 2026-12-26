# Environment preparation and repository assessment

**Status: Phase 5.1/5.2 preparation.** This record describes the local tooling and typed configuration; application database connections remain out of scope.

The Docker and container results below are historical observations from the earlier preparation run. Phase 5.6.2 later verified Docker Engine, checked the existing project volume read-only, and recovered the dev service on port 5434. See the [Phase 5.6.2 verification record](phase-5.6.2-verification.md) for current results.

## Observed repository state

| Area | Finding |
|---|---|
| Runtime | Normal workspace shell reports Node.js 24.21.0 and npm 11.19.0. |
| Framework | NestJS common/core/platform-express 12.6.3; CLI 12.0.15; Terminus 12.2.1. |
| TypeScript/module | TypeScript 6.0.3 installed; package type is module; tsconfig uses NodeNext module and resolution. |
| Build/test | Nest CLI build; Vitest 4.1.12 and Vite 8.4.0; unit and E2E configs are present. |
| Configuration | Existing global ConfigModule now loads a typed `database` namespace through the existing `validateEnvironment` path. Development and ordinary tests may omit database URLs; production requires `DATABASE_URL` and verified TLS. |
| HTTP/bootstrap | Express adapter, current middleware/bootstrap, Pino, request correlation, security, Swagger, health and graceful shutdown are present and were left unchanged. |
| Database folders | src/database contains only its placeholder; prisma/migrations contains only .gitkeep. |
| Environment files | At Phase 5.1/5.2, .env.example existed and no local .env was overwritten or created. Phase 5.6.2 later created an ignored local .env using the verified existing development credentials. |
| Compose | No Compose configuration existed before this phase. compose.yaml now defines postgres-dev and a separately profiled postgres-test. |
| Docker | Historical Phase 5.1/5.2 checks verified Docker 29.10.2, Compose v5.8.1, and internal PostgreSQL 18.7 checks; Windows denied publishing host port 5432. Phase 5.6.2 verified the same project volume, recreated only postgres-dev, and passed host connection checks on 127.0.0.1:5434. |
| Readiness | Phase 4 review is CONDITIONALLY_READY. Infrastructure preparation is separable from business schemas; 59 source OQs still gate affected domain decisions and migrations. |

## Version choice

The workspace runtime is Node 24.21.0. Prisma ORM 7 requires Node 20.19+, 22.12+, or 24.0+ and TypeScript 5.4+; PostgreSQL 18 is listed as supported. This repository already uses ESM and NodeNext, so Prisma's ESM packaging does not require a module-system migration. Prisma 7.10.1, client 7.10.1, adapter 7.10.1, pg 8.23.1 and @types/pg 8.23.1 are installed.

Prisma 8 was not selected because official release status currently identifies it as a release candidate; the requested stable Prisma 7 line is preferred. See [dependency versions and references](dependency-versions.md).

## Installation environment note

The network-authorized npm installation completed. The elevated installation process reported Node.js 20.19.5/npm 10.8.2 and emitted EBADENGINE warnings for existing project tooling whose declared engines require Node 22.22.3 or Node 24.15.0 and newer. The regular workspace shell reports Node 24.21.0/npm 11.19.0 and the installed Prisma CLI reports that runtime. Use the regular project shell for future npm/build operations. No existing dependencies were deliberately upgraded.

npm reported 5 dependency vulnerabilities during install (2 low and 3 high). No audit-fix command was run. This phase did not inspect or remediate those unrelated dependency findings.

## Outstanding blockers

- The earlier Windows denial on `127.0.0.1:5432` is resolved for the bakery service by its verified loopback binding on port 5434. Windows PostgreSQL services remain on ports 5432 and 5433.
- The separately profiled test PostgreSQL service has not been started or checked. Do not treat the development container as an integration-test database.
- Phase 5.3 provides a model-free schema and `prisma.config.ts`. Phase 5.4 adds explicit runtime adapter configuration and CA loading, but `AppModule` still does not connect to PostgreSQL. See the [Phase 5.4 verification record](phase-5.4-verification.md).
- Phase 4 business decisions remain open. They block affected business models and migrations, not this local infrastructure setup.
- Production database hosting, credentials, backup, monitoring and deployment policy are not selected here.

