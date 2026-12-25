# PostgreSQL storage safety

## Evidence and status

The historical [Phase 5.2 record](phase-5.2-verification.md) reports a stopped development container and a retained Compose volume named `bakery-backend_postgres-dev-data`. It does not establish the volume's current contents or whether it has a backup. The current Docker Engine could not be reached, so no container, image, volume, or bind mount could be inspected. Separately, the Windows host has running PostgreSQL 14 and 18 service registrations with data paths under `C:\Program Files\PostgreSQL`; access to both `PG_VERSION` files and directory ownership queries was denied. No PostgreSQL cluster signature was found within the project workspace, and Docker Desktop's WSL-backed storage was not visible.

**Disposition: preserve as potentially valuable, unverified data.** Do not remove, reinitialize, rename, migrate, or mount the historical volume or either Windows service data directory into another major version. No volume or service data operation was performed during Phase 5.6.2.

## Compose storage

The checked-in Compose file defines separate named volumes for development and the test profile. PostgreSQL 18 mounts its development volume at `/var/lib/postgresql`, matching the official image's PostgreSQL 18 layout. Stopping `postgres-dev` preserves its named volume. The test volume is separate and has not been inspected or started in this phase.

The actual resolved volume names and Docker Desktop backing paths were not confirmed because `docker volume inspect` requires the unavailable Engine. The two Windows services' process mapping and protected data directories also could not be inspected. No backup was verified. The repository has general backup/restore policy in [data lifecycle](../data-lifecycle.md) and [database security](../database-security.md), but no project-specific PostgreSQL backup artifact or completed restore was identified in the workspace. Do not claim any of these stores is empty or recoverable until an authorized backup and read-only inspection establish that.

## If the historical cluster is older than PostgreSQL 18

Keep the original container and storage intact. Do not point PostgreSQL 18 at the older cluster. First verify the cluster's `PG_VERSION`, ownership, data importance, application compatibility, and a restorable backup. A future, separately authorized plan may compare:

- Logical export with `pg_dump` and restore into new PostgreSQL 18 storage.
- `pg_upgrade` with both supported major-version binaries, a verified pre-upgrade backup, and a tested rollback path.
- A separate PostgreSQL 18 instance and new project-specific volume, leaving the old service and data untouched.

Any transfer, upgrade, or destructive cleanup requires explicit owner authorization after backup and verification planning. None was performed here.
