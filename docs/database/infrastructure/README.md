# PostgreSQL and Prisma environment preparation

**Phase 5.1 status: partially complete. Phase 5.2 and Phase 5.3 status: implementation complete; verification is recorded separately.** Docker 29.10.2 and Compose v5.8.1 are available. Compose configuration validates, and the PostgreSQL 18.7 development container passed internal readiness and CLI SQL checks. Windows denied publishing host port 5432, so the check used a temporary Compose override with no host port; the container is stopped and its named volume remains. The isolated test-profile service has not been started. Phase 5.3 adds a model-free Prisma configuration/schema and generated client without opening an application connection.

## Start here

1. Read [environment preparation](environment-preparation.md) and [selected dependency versions](dependency-versions.md).
2. Follow [PostgreSQL local setup](postgresql-local-setup.md) and the [Compose operations guide](docker-compose-guide.md).
3. Review [development and test isolation](database-environments.md), [connection guide](database-connection-guide.md), and [environment security](environment-security.md).
4. See the [Prisma integration plan](prisma-integration-plan.md), [troubleshooting](troubleshooting.md), and [verification record](phase-5.1-verification.md).
5. For Phase 5.2, read [typed configuration](database-configuration.md), [validation rules](database-validation.md), [pool and timeouts](connection-pool.md), [SSL policy](database-ssl.md), and the [verification record](phase-5.2-verification.md).
6. For Phase 5.3, read [Prisma CLI configuration](prisma-configuration.md), [schema organization](prisma-schema-organization.md), [CLI commands](prisma-cli-commands.md), [client generation](prisma-client-generation.md), [build integration](prisma-build-integration.md), [migration workflow](migration-workflow-plan.md), and the [verification record](phase-5.3-verification.md).

The repository uses PostgreSQL 18.7 from the official Docker image, Prisma ORM 7.10.1, and the PostgreSQL driver adapter. The existing project is ESM with NodeNext TypeScript settings. Docker Compose defines a default development service and an isolated test-profile service. Test service credentials, port, database and volume are separate.

The 59 Phase 4 open questions remain open. The Phase 4 readiness review permits infrastructure preparation while each business schema remains gated by its affected owner decisions. No database connection is required by application startup.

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

Phase 5.1 installs database-related packages and prepares local infrastructure and documentation. Phase 5.2 validates typed database configuration and integrates it into the existing ConfigModule. Phase 5.3 adds root Prisma CLI configuration, a model-free PostgreSQL schema, a generated ESM client, and CLI scripts. No business models, migrations, seed, database pool, application database connection, or business behavior was added. The development server was checked using Docker's internal network and `psql`; host-port publishing and the separate test-profile service remain unverified.

