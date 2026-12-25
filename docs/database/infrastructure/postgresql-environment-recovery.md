# PostgreSQL environment recovery

**Status: blocked before database startup.** This assessment records the Windows environment visible to the project on 2026-12-25. The previous Phase 5.1/5.2 records describe an earlier Docker run; they are historical evidence, not proof that the Engine or its volume is currently accessible.

## Current findings

| Check | Result |
|---|---|
| Docker CLI | Available: 29.10.2. Docker also warns that access to the user's Docker CLI config file is denied; that file was not read or changed. |
| Docker Compose | Available: v5.8.1. |
| Docker Engine | Unavailable to this session. The Docker named pipe `//./pipe/docker_engine` is missing, so Engine requests cannot connect. |
| WSL | `wsl --status` returned Access Denied. No WSL or Windows settings were changed. |
| Host architecture | Windows reports AMD64. Docker Engine architecture could not be queried. |
| Node.js / npm | Node.js 24.21.0 and npm 11.19.0. On this PowerShell setup, use `npm.cmd`. |
| Prisma | `npm.cmd run prisma:version` passed: CLI and Client 7.10.1. Installed `@prisma/adapter-pg` is 7.10.1 and `pg` is 8.23.1. |
| Compose syntax | `docker compose config --quiet` passed with temporary process-only placeholder values. It did not contact an Engine or create a file. |
| Local environment file | None is present. `.env.example` is the only `.env*` file and remains a template. The process has no database URL or PostgreSQL credential variables set. |
| PostgreSQL ports | `netstat` found PostgreSQL processes listening on `0.0.0.0:5432` (PID 9764) and `0.0.0.0:5433` (PID 9576). Both ports are occupied, and these listeners are broader than the Compose loopback-only binding. No process was stopped. |
| Windows PostgreSQL services | `postgresql-x64-14` and `postgresql-x64-18` are both `RUNNING` with automatic startup. Their service PIDs are 7100 and 6172; access restrictions prevented mapping the listener PIDs to those services. Their ownership by this project is unverified. |
| PostgreSQL data paths | Service registrations point to `C:\Program Files\PostgreSQL\14\data` and `C:\Program Files\PostgreSQL\18\data`. Reads of both `PG_VERSION` files and directory ownership queries were denied. Actual cluster versions, contents, and ownership remain unknown. No PostgreSQL cluster signature was found inside the workspace. |

The old Phase 5.2 report says Compose previously started a PostgreSQL 18.7 development container for internal readiness and read-only SQL checks, then stopped it while retaining the named volume `bakery-backend_postgres-dev-data`. Because the Engine is unavailable now, the volume's current existence, contents, version, ownership, and backup state could not be independently checked. The separate Windows PostgreSQL 14 and 18 services and their data paths are also not verified as project-owned. Treat all of this storage as valuable unknown data and preserve it. See the [upgrade and recovery plan](postgresql-upgrade-plan.md).

## Compose and database configuration

The checked-in `compose.yaml` selects `postgres:18.7-bookworm` by default. `postgres-dev` uses a project-named persistent volume and binds its container port only to `127.0.0.1:${POSTGRES_PORT:-5432}`. The isolated `postgres-test` service is behind the `test` profile, has separate credentials/database/volume, and defaults to loopback port 5433. Both host ports are currently occupied by existing PostgreSQL processes, so Compose must not be started on those defaults. Both health checks use `pg_isready`; readiness alone does not authenticate the application user or prove SQL execution.

The sample URLs in `.env.example` resolve to localhost, separate ports, and separate development/test database names. Their passwords are placeholders. No real URL was copied into a local file, and no `DATABASE_URL` was configured because the service, port, ownership, and database state are not verified. Development and ordinary test startup may omit the URL; production requires a configured URL and verified TLS. Test and shadow database provisioning is outside this phase.

The image's PostgreSQL 18 data location and current support evidence are recorded in [version compatibility](postgresql-version-compatibility.md). Storage findings and the preservation boundary are in [storage safety](postgresql-storage-safety.md), and the URL/environment details are in [local database configuration](local-database-configuration.md).

## Safe resumption

1. Open Docker Desktop in the same Windows user session and wait for its status to show that the Engine is running. If Docker Desktop presents a prerequisite prompt, use its supported user-facing remediation; this phase did not install OS components or change virtualization settings.
2. In the project directory, verify `docker info` and `docker compose version`. If `wsl --status` still reports Access Denied, resolve that in the normal interactive Windows session before relying on WSL-backed storage.
3. Inspect existing project containers, image IDs, port mappings, named volumes, mounts, PostgreSQL logs/version, and available backups before starting or changing any service. Identify the historical development volume and the two Windows services without attaching unknown storage to a different PostgreSQL major version.
4. Have an authorized Windows account map the listener PIDs to their parent services and inspect the protected `PG_VERSION` files. Leave existing services running. Check for a verified free loopback port; do not use 5432 or 5433 while occupied.
5. Only after the storage and port checks pass, prepare ignored local credentials and a URL for the verified local development target. Keep the test and shadow targets separate. Then start only `postgres-dev`, inspect sanitized logs and health, and run the read-only connection and UUID checks listed in [Phase 5.6.2 verification](phase-5.6.2-verification.md).

No database service was started in this assessment. No data directory or volume was altered. No migration, schema introspection, database write, or production connection was attempted.
