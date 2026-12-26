# PostgreSQL and Prisma environment preparation

**Phase 5.6.2 local development recovery is complete.** The existing bakery PostgreSQL 18.7 container was recreated only to add the loopback host mapping `127.0.0.1:5434`; the verified `bakery-backend_postgres-dev-data` volume was reused. Health, authentication, read-only SQL, PostgreSQL 18, and UUID v7 checks passed. Docker CLI/Engine are 29.10.2 and Compose is v5.8.1. The Windows PostgreSQL 14/18 services remain untouched on ports 5432/5433. Test/shadow databases and executable foundation schema/migrations remain separate gates. See the [Phase 5.6.2 verification](phase-5.6.2-verification.md), [environment recovery](postgresql-environment-recovery.md), [storage safety](postgresql-storage-safety.md), and [remaining design decisions](../final-review/foundation-schema-remaining-decisions.md). Phase 5.5's production startup connection requirement remains unchanged.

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
10. For Phase 5.6.2, read the [environment recovery](postgresql-environment-recovery.md), [version compatibility](postgresql-version-compatibility.md), [storage safety](postgresql-storage-safety.md), [local configuration](local-database-configuration.md), [upgrade/recovery plan](postgresql-upgrade-plan.md), and [verification record](phase-5.6.2-verification.md).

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

