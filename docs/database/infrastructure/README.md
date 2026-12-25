# PostgreSQL and Prisma environment preparation

**Phases 5.1–5.5 are implemented; Phase 5.6.1 recorded scoped owner approval. Phase 5.6.2 is partially complete and blocked before startup because the current Docker Engine is inaccessible.** The older Phase 5.1/5.2 reports retain historical evidence of a PostgreSQL 18.7 internal check and a stopped service with its named volume; neither proves the current Engine or volume state. In the current assessment Docker CLI 29.10.2, Compose v5.8.1, Prisma CLI/Client 7.10.1, and Compose syntax validation passed, but `docker info` could not connect to the missing Engine pipe and WSL status returned Access Denied. No local `.env` exists. Running Windows PostgreSQL 14 and 18 services occupy ports 5432 and 5433 on `0.0.0.0`; their data ownership and cluster versions could not be verified. No container, volume, authentication, SQL, or `uuidv7()` check was performed. Read [Phase 5.6.2 verification](phase-5.6.2-verification.md) and [environment recovery](postgresql-environment-recovery.md). The [owner record](../final-review/foundation-schema-owner-approval.md), [final specification](../final-review/foundation-schema-final-specification.md), and [remaining decisions](../final-review/foundation-schema-remaining-decisions.md) remain separate gates. Phase 5.5 still requires a successful database connection during production startup; development and ordinary test startup remain independent.

## Start here

1. Read [environment preparation](environment-preparation.md) and [selected dependency versions](dependency-versions.md).
2. Follow [PostgreSQL local setup](postgresql-local-setup.md) and the [Compose operations guide](docker-compose-guide.md).
3. Review [development and test isolation](database-environments.md), [connection guide](database-connection-guide.md), and [environment security](environment-security.md).
4. See the [Prisma integration plan](prisma-integration-plan.md), [troubleshooting](troubleshooting.md), and [verification record](phase-5.1-verification.md).
5. For Phase 5.2, read [typed configuration](database-configuration.md), [validation rules](database-validation.md), [pool and timeouts](connection-pool.md), [SSL policy](database-ssl.md), and the [verification record](phase-5.2-verification.md).
6. For Phase 5.3, read [Prisma CLI configuration](prisma-configuration.md), [schema organization](prisma-schema-organization.md), [CLI commands](prisma-cli-commands.md), [client generation](prisma-client-generation.md), [build integration](prisma-build-integration.md), [migration workflow](migration-workflow-plan.md), and the [verification record](phase-5.3-verification.md).
7. For Phase 5.4, read the [DatabaseModule guide](database-module.md), [PrismaService guide](prisma-service.md), [PostgreSQL adapter guide](postgresql-adapter.md), [resource ownership](database-resource-ownership.md), and [verification record](phase-5.4-verification.md).
8. For Phase 5.5, read the [connection lifecycle](connection-lifecycle.md), [retry policy](connection-retry-policy.md), [failure classification](database-failure-classification.md), [graceful shutdown](database-graceful-shutdown.md), and [verification record](phase-5.5-verification.md).
9. For Phase 5.6, read the [owner approval record](../final-review/foundation-schema-owner-approval.md), [final specification](../final-review/foundation-schema-final-specification.md), [remaining decisions](../final-review/foundation-schema-remaining-decisions.md), historical [approval package](../final-review/foundation-schema-approval-package.md), and [migration verification record](phase-5.6-verification.md). These do not authorize implementation or a database command.
10. For Phase 5.6.2, read the [environment recovery](postgresql-environment-recovery.md), [version compatibility](postgresql-version-compatibility.md), [storage safety](postgresql-storage-safety.md), [local configuration](local-database-configuration.md), [upgrade/recovery plan](postgresql-upgrade-plan.md), and [verification record](phase-5.6.2-verification.md). The runtime portion is blocked until Docker Engine access and existing-storage safety can be verified.

The repository uses PostgreSQL 18.7 from the official Docker image, Prisma ORM 7.10.1, and the PostgreSQL driver adapter. The existing project is ESM with NodeNext TypeScript settings. Docker Compose defines a default development service and an isolated test-profile service. Test service credentials, port, database and volume are separate.

The 59 Phase 4 open questions remain open. The Phase 4 readiness review permits infrastructure preparation while each business schema remains gated by its affected owner decisions. Production startup now requires PostgreSQL; no business schema or table is created.

## Quick commands

PowerShell users can call npm as npm.cmd:

- npm.cmd run db:up
- npm.cmd run db:status
- npm.cmd run db:logs
- npm.cmd run db:stop
- npm.cmd run db:test:up
- npm.cmd run db:test:status
- npm.cmd run db:test:stop

The test profile does not start as part of ordinary development startup. Stopping a service preserves its named volume. Do not use a volume-removal command to troubleshoot.

## Scope boundary

Phase 5.1 installs database-related packages and prepares local infrastructure and documentation. Phase 5.2 validates typed database configuration and integrates it into the existing ConfigModule. Phase 5.3 adds root Prisma CLI configuration, a model-free PostgreSQL schema, a generated ESM client, and CLI scripts. Phase 5.4 adds an explicitly imported Nest module, typed Prisma service, and adapter mapping. Phase 5.5 connects and verifies the database before production listening, then coordinates Prisma cleanup after HTTP draining. No business models, migrations, seed, database table, or business behavior was added. Development and ordinary test startup remain database independent. The development server was checked using Docker's internal network and `psql`; host-port publishing and the separate test-profile service remain unverified.

