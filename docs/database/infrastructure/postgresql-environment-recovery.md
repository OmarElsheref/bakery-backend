# PostgreSQL environment recovery

**Status: Phase 5.6.2 development recovery complete.** The current Docker Engine was verified, the existing project volume was inspected read-only, and the bakery PostgreSQL 18.7 service is healthy on loopback port 5434. The Phase 5.1/5.2 records remain historical evidence for the container's earlier run. Phase 5.6.3 added the logical test and shadow databases on the existing cluster without creating a new container or volume; see the [current Phase 5.6.3 report](phase-5.6.3-verification.md).

## Current findings

| Check | Result |
|---|---|
| Docker CLI | Available: 29.10.2. Docker also warns that access to the user's Docker CLI config file is denied; that file was not read or changed. |
| Docker Compose | Available: v5.8.1. |
| Docker Engine | Verified: 29.10.2, Linux, x86_64. The authorized Docker operations completed; the regular sandboxed CLI still warns about Docker config/pipe access. |
| WSL | `wsl --version` returned 3.0.5.0. `wsl --status` remains Access Denied; no WSL or Windows settings were changed. |
| Host architecture | Windows AMD64; Docker Engine reports x86_64. |
| Node.js / npm | Node.js 24.21.0 and npm 11.19.0. On this PowerShell setup, use `npm.cmd`. |
| Prisma | `npm.cmd run prisma:version` passed: CLI and Client 7.10.1. Installed `@prisma/adapter-pg` is 7.10.1 and `pg` is 8.23.1. |
| Compose syntax | `docker compose config --quiet` passed with the ignored local `.env`; it resolves only `postgres-dev` on loopback port 5434 for this phase. |
| Local environment file | Ignored `.env` was created from `.env.example` using the existing container's initialization settings. Its development URL is configured; test and shadow URLs are absent. Credentials are not printed. |
| PostgreSQL ports | `netstat` found PostgreSQL processes listening on `0.0.0.0:5432` (PID 9764) and `0.0.0.0:5433` (PID 9576). Both ports are occupied, and these listeners are broader than the Compose loopback-only binding. No process was stopped. |
| Windows PostgreSQL services | `postgresql-x64-14` and `postgresql-x64-18` are both `RUNNING` with automatic startup. Their service PIDs are 7100 and 6172; access restrictions prevented mapping the listener PIDs to those services. Their ownership by this project is unverified. |
| Bakery container and volume | Compose labels confirm project `bakery-backend`, service `postgres-dev`, and the project volume `bakery-backend_postgres-dev-data` mounted at `/var/lib/postgresql`. Read-only inspection found `PG_VERSION=18`, `global/pg_control`, and `base` under `/18/docker`. |
| PostgreSQL service | Healthy PostgreSQL 18.7; Docker reports the exact host mapping `127.0.0.1:5434` to container port 5432. |

The prior stopped container had no host binding because its Compose labels recorded a no-host-port override. Compose recreated only `postgres-dev`, reused the verified volume, and applied port 5434. PostgreSQL logs confirm the existing database was detected and initialization was skipped. The Windows PostgreSQL 14 and 18 services remain outside this project target and were not modified. Their data ownership remains unknown; see the [upgrade and recovery plan](postgresql-upgrade-plan.md).

## Compose and database configuration

The checked-in `compose.yaml` selects `postgres:18.7-bookworm`. The reused bakery volume is mounted at `/var/lib/postgresql`, matching the PostgreSQL 18 image layout, and contains initialized version 18 storage. The development service binds to `127.0.0.1:5434:5432`. At the time of Phase 5.6.2, a separate test service was still defined but not started. Phase 5.6.3 removed that service and provisioned logical test/shadow databases on the existing verified cluster; see the [current isolation record](database-environments.md).

The local `DATABASE_URL` resolves to the verified development service on `127.0.0.1:5434`. It was built from the existing container's configured user, database, and initialization password. The password matches a local-only placeholder in `.env.example`; it was preserved, and authentication passed. No password reset was performed. Test and shadow URLs remain unset. Development and ordinary test startup may omit a database URL; production requires a configured URL and verified TLS.

The image's PostgreSQL 18 data location and current support evidence are recorded in [version compatibility](postgresql-version-compatibility.md). Storage findings and the preservation boundary are in [storage safety](postgresql-storage-safety.md), and the URL/environment details are in [local database configuration](local-database-configuration.md).

## Completion and boundaries

Host authentication and a `BEGIN READ ONLY` SQL transaction passed. PostgreSQL returned version 18.7, the intended database/user, `SELECT 1 = 1`, native UUID type, and UUID version 7. The only non-system schema is `public`; it has no relations or routines, and no Prisma migration table exists. Test/shadow databases and application health endpoints remain outside this phase.
