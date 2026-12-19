# PostgreSQL and Prisma environment preparation

**Phase 5.1 status: partially complete.** Dependencies and local configuration are prepared. The `docker` executable is unavailable on PATH, so Docker Desktop installation and daemon availability cannot be determined; Compose validation, container health, and PostgreSQL connection checks remain blocked. No Phase 5.2 work was started.

## Start here

1. Read [environment preparation](environment-preparation.md) and [selected dependency versions](dependency-versions.md).
2. Follow [PostgreSQL local setup](postgresql-local-setup.md) and the [Compose operations guide](docker-compose-guide.md).
3. Review [development and test isolation](database-environments.md), [connection guide](database-connection-guide.md), and [environment security](environment-security.md).
4. See the [Prisma integration plan](prisma-integration-plan.md), [troubleshooting](troubleshooting.md), and [verification record](phase-5.1-verification.md).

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

Phase 5.1 installs database-related packages and prepares local infrastructure and documentation. It creates no Prisma schema/configuration, generated client, migration, seed, application database provider, or database behavior. Docker connectivity is not verified because the docker command is unavailable.

