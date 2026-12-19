# Environment preparation and repository assessment

**Status: Phase 5.1 preparation, partially verified.** This is an environment and tooling setup record; it does not configure database behavior in the application.

## Observed repository state

| Area | Finding |
|---|---|
| Runtime | Normal workspace shell reports Node.js 24.21.0 and npm 11.19.0. |
| Framework | NestJS common/core/platform-express 12.6.3; CLI 12.0.15; Terminus 12.2.1. |
| TypeScript/module | TypeScript 6.0.3 installed; package type is module; tsconfig uses NodeNext module and resolution. |
| Build/test | Nest CLI build; Vitest 4.1.12 and Vite 8.4.0; unit and E2E configs are present. |
| Configuration | Existing ConfigModule validates the application's known variables. New database values are documented but are not added to typed configuration or required at startup. |
| HTTP/bootstrap | Express adapter, current middleware/bootstrap, Pino, request correlation, security, Swagger, health and graceful shutdown are present and were left unchanged. |
| Database folders | src/database contains only its placeholder; prisma/migrations contains only .gitkeep. |
| Environment files | .env.example exists. No local .env was overwritten or created. Existing .env.* ignore rules preserve the template exception. |
| Compose | No Compose configuration existed before this phase. compose.yaml now defines postgres-dev and a separately profiled postgres-test. |
| Docker | The docker executable is unavailable on PATH, so Docker Desktop installation and daemon availability cannot be determined. |
| Readiness | Phase 4 review is CONDITIONALLY_READY. Infrastructure preparation is separable from business schemas; 59 source OQs still gate affected domain decisions and migrations. |

## Version choice

The workspace runtime is Node 24.21.0. Prisma ORM 7 requires Node 20.19+, 22.12+, or 24.0+ and TypeScript 5.4+; PostgreSQL 18 is listed as supported. This repository already uses ESM and NodeNext, so Prisma's ESM packaging does not require a module-system migration. Prisma 7.10.1, client 7.10.1, adapter 7.10.1, pg 8.23.1 and @types/pg 8.23.1 are installed.

Prisma 8 was not selected because official release status currently identifies it as a release candidate; the requested stable Prisma 7 line is preferred. See [dependency versions and references](dependency-versions.md).

## Installation environment note

The network-authorized npm installation completed. The elevated installation process reported Node.js 20.19.5/npm 10.8.2 and emitted EBADENGINE warnings for existing project tooling whose declared engines require Node 22.22.3 or Node 24.15.0 and newer. The regular workspace shell reports Node 24.21.0/npm 11.19.0 and the installed Prisma CLI reports that runtime. Use the regular project shell for future npm/build operations. No existing dependencies were deliberately upgraded.

npm reported 5 dependency vulnerabilities during install (2 low and 3 high). No audit-fix command was run. This phase did not inspect or remediate those unrelated dependency findings.

## Outstanding blockers

- Docker and Docker Compose are unavailable, preventing Compose parsing and service startup.
- Development/test PostgreSQL health, authentication and SELECT 1 are unverified until Docker is installed and running.
- Prisma schema generation, compatibility of a generated client with the project build, and migration configuration belong to later Phase 5.3/5.6; no schema or config was created here.
- Phase 4 business decisions remain open. They block affected business models and migrations, not this local infrastructure setup.
- Production database hosting, credentials, backup, monitoring and deployment policy are not selected here.

