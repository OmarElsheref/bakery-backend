# Environment preparation and repository assessment

**Status: Phase 5.1/5.2 preparation.** This record describes the local tooling and typed configuration; application database connections remain out of scope.

The Docker and container results below are historical observations from the earlier preparation run. For the later environment check, see the current [Phase 5.6.2 verification record](phase-5.6.2-verification.md); Docker Engine was not accessible in that session, so old container/volume findings were not treated as current state.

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
| Environment files | .env.example exists. No local .env was overwritten or created. Existing .env.* ignore rules preserve the template exception. |
| Compose | No Compose configuration existed before this phase. compose.yaml now defines postgres-dev and a separately profiled postgres-test. |
| Docker | Docker 29.10.2 and Compose v5.8.1 are available. Compose configuration validates. The PostgreSQL 18.7 development container passed internal health, `pg_isready`, server-version, and `SELECT 1` checks. Windows denied publishing host port 5432, so verification used a temporary override without host-port publication. The container is stopped; its named volume remains. |
| Readiness | Phase 4 review is CONDITIONALLY_READY. Infrastructure preparation is separable from business schemas; 59 source OQs still gate affected domain decisions and migrations. |

## Version choice

The workspace runtime is Node 24.21.0. Prisma ORM 7 requires Node 20.19+, 22.12+, or 24.0+ and TypeScript 5.4+; PostgreSQL 18 is listed as supported. This repository already uses ESM and NodeNext, so Prisma's ESM packaging does not require a module-system migration. Prisma 7.10.1, client 7.10.1, adapter 7.10.1, pg 8.23.1 and @types/pg 8.23.1 are installed.

Prisma 8 was not selected because official release status currently identifies it as a release candidate; the requested stable Prisma 7 line is preferred. See [dependency versions and references](dependency-versions.md).

## Installation environment note

The network-authorized npm installation completed. The elevated installation process reported Node.js 20.19.5/npm 10.8.2 and emitted EBADENGINE warnings for existing project tooling whose declared engines require Node 22.22.3 or Node 24.15.0 and newer. The regular workspace shell reports Node 24.21.0/npm 11.19.0 and the installed Prisma CLI reports that runtime. Use the regular project shell for future npm/build operations. No existing dependencies were deliberately upgraded.

npm reported 5 dependency vulnerabilities during install (2 low and 3 high). No audit-fix command was run. This phase did not inspect or remediate those unrelated dependency findings.

## Outstanding blockers

- Windows currently denies Docker publication of `127.0.0.1:5432`; use an available local port or resolve the host reservation before connecting from a local application. The dev container itself was verified internally.
- The separately profiled test PostgreSQL service has not been started or checked. Do not treat the development container as an integration-test database.
- Phase 5.3 provides a model-free schema and `prisma.config.ts`. Phase 5.4 adds explicit runtime adapter configuration and CA loading, but `AppModule` still does not connect to PostgreSQL. See the [Phase 5.4 verification record](phase-5.4-verification.md).
- Phase 4 business decisions remain open. They block affected business models and migrations, not this local infrastructure setup.
- Production database hosting, credentials, backup, monitoring and deployment policy are not selected here.

