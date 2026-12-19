# ADR 026: Local PostgreSQL and Prisma environment

- **Status:** Proposed for owner review; not approved for production
- **Date:** 2026-12-18
- **Scope:** Phase 5.1 local development dependency versions and PostgreSQL Compose services
- **Supersedes:** None

## Context

Phase 4.12 provides a conditional database design handoff, but its business open questions remain unresolved. Phase 5.1 is limited to preparing local tooling and must not create an executable business schema, connect the NestJS application to a database, or begin Phase 5.2. The existing project uses Node.js 24, ESM, NodeNext TypeScript, and npm with a package lockfile. Local database services need development/test isolation and must not expose PostgreSQL on external interfaces.

## Proposed decision

1. Pin local database dependencies to `prisma` 7.10.1, `@prisma/client` 7.10.1, and `@prisma/adapter-pg` 7.10.1. Pin `pg` and `@types/pg` to 8.23.1. Keep Prisma CLI, client, and adapter on one exact Prisma version.
2. Use the official `postgres:18.7-bookworm` image for local development and tests. The image tag is versioned, while Compose allows the image tag to be overridden through `POSTGRES_IMAGE_TAG`.
3. Define `postgres-dev` as the default Compose service. Bind its host port to loopback only, persist data in `postgres-dev-data`, and wait on a `pg_isready` health check.
4. Define `postgres-test` behind the `test` profile. Give it separate database credentials, host port, and named volume. Do not start it during ordinary application startup.
5. Keep local-only values in `.env.example`; developers copy it to an ignored `.env` and replace the example passwords for their machine. Do not require database variables in NestJS configuration or application bootstrap during Phase 5.1.
6. Record connection URL examples and startup/stop/log/status commands in the infrastructure guide. Stopping services preserves volumes; no routine command removes persistent database data.
7. Treat the choice as local development preparation only. Production PostgreSQL hosting, credentials, TLS, backup/restore, monitoring, and deployment remain undecided.
8. Do not create `prisma/schema.prisma`, `prisma.config.ts`, generated Prisma Client output, migrations, seeds, or business models in this phase. No subsequent phase is started without separate owner authorization; Prisma configuration/schema work is assigned to its documented later phase.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Install Prisma 8 release candidate | The brief prefers stable Prisma 7 and Prisma 8 is not the selected stable line. |
| Float the PostgreSQL image at `latest` | Image updates would be non-reproducible and may change major versions. |
| Use one database and one volume for development and tests | Test cleanup or fixture work could affect developer data. |
| Expose PostgreSQL on all host interfaces | Local application and GUI access only require loopback; a wider bind increases exposure. |
| Require database availability during NestJS bootstrap | The application does not use persistence yet, so startup should remain independent of Docker. |

## Consequences and verification limits

- Exact local packages and lockfile entries make the selected dependency set reproducible.
- PostgreSQL development and test data are separate by database, credentials, port, and volume.
- The Compose definitions cannot be validated or started in the current implementation environment because Docker is unavailable. Service health, server version, authentication, and `SELECT 1` remain unverified.
- Dependency installation through the approved network escalation ran under Node 20.19.5/npm 10.8.2 and emitted engine warnings for existing packages. The normal workspace runtime is Node 24.21.0/npm 11.19.0; build, lint, unit, and E2E checks passed there after installation.
- This ADR does not approve any of the Phase 4 business schema proposals or close any open question. All 59 Phase 4 questions remain open.

## Approval record

No owner approval is recorded. Record any acceptance, amendment, scope, owner, and date here before treating this ADR as an approved production decision.

## Related

- [Phase 5.1 infrastructure guide](../database/infrastructure/README.md)
- [Selected dependency versions](../database/infrastructure/dependency-versions.md)
- [Compose operations](../database/infrastructure/docker-compose-guide.md)
- [Database readiness and traceability](../database/database-design-readiness.md)
- [Phase 4.12 baseline](025-consolidated-database-design-baseline.md)
- [Development roadmap](../roadmap/development-roadmap.md)
