# PostgreSQL environment troubleshooting

| Symptom | Safe checks and response |
|---|---|
| docker command not found | Install/enable Docker Desktop manually, then open a new terminal and run docker --version and docker compose version. This phase does not install Docker or change Windows settings. |
| Docker daemon not running | Start Docker Desktop, wait for its engine, then run docker info. Do not retry Compose until the daemon responds. |
| WSL-related Docker issue | Check wsl --status and Docker Desktop's WSL integration settings. Use Docker's official Windows guidance; do not change OS features automatically. |
| PostgreSQL port already in use | Check Get-NetTCPConnection -LocalPort 5432 in PowerShell. Set POSTGRES_PORT to another available localhost port in .env, then update DATABASE_URL to match. Do not stop an unrelated service. |
| A test or shadow connection is denied | Use the separate `TEST_DATABASE_URL` or `SHADOW_DATABASE_URL` for the intended logical database. Do not change database ACLs to enable cross-database access; inspect the role and target identity first. |
| Authentication failure | Confirm the service, database, username and URL match the same environment. Existing named volumes retain initialization credentials. Changing POSTGRES_PASSWORD in .env does not alter the existing PostgreSQL role password. |
| Database does not exist | On an already initialized volume, `POSTGRES_DB` does not rename or create a newly selected database. Confirm the intended local cluster and database list before any reviewed provisioning. Do not remove the volume as a shortcut. |
| Connection refused | Confirm Docker Desktop is running, the selected service is running/healthy, and the URL uses localhost plus the published host port. Another container must use service DNS such as postgres-dev:5432. |
| Invalid database URL | Use the operation-specific variable: `DATABASE_URL`, `MIGRATION_DATABASE_URL`, `TEST_DATABASE_URL`, or `SHADOW_DATABASE_URL`. Percent-encode reserved characters in credentials; omit unsupported or conflicting query options. Set SSL mode, application name, and statement timeout through their dedicated `DB_*` variables. |
| Container unhealthy | Inspect npm.cmd run db:logs or docker compose logs postgres-dev. Check the health command, credentials, available disk space and port. PostgreSQL 18 image data belongs under the /var/lib/postgresql volume. |
| Existing volume has different initialization credentials | Initialization variables apply only to an empty cluster. Use the original credentials or a reviewed local password change after backup. Never delete a persistent volume routinely to reset a password. |
| Prisma package version mismatch | Run npm.cmd ls prisma @prisma/client @prisma/adapter-pg. Keep all Prisma packages aligned at 7.10.1; regenerate only in its authorized future phase. |
| Unsupported Node version | Run node --version and npm.cmd --version in the same terminal. Prisma 7 requires Node 20.19+, 22.12+, or 24.0+; the current project dependencies also emit engine warnings below their declared Node requirements. |
| TypeScript/module incompatibility | This project is already ESM and NodeNext. Do not switch to CommonJS or rewrite tsconfig as a workaround; test generated-client compilation in Phase 5.3. |
| npm installation failure | Run the exact pinned commands in dependency-versions.md using npm.cmd on Windows. If registry access is blocked, use an authorized network environment and rerun; do not use audit fix --force or replace npm. |
| Docker image pull/network failure | Check network/proxy access to Docker Hub. Keep the pinned image tag; do not switch to latest. |

