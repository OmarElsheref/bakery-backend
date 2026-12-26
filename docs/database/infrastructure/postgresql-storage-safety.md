# PostgreSQL storage safety

## Evidence and status

The historical [Phase 5.2 record](phase-5.2-verification.md) reports a stopped development container and a retained Compose volume named `bakery-backend_postgres-dev-data`. Current read-only Docker inspection confirmed the volume's Compose project/service association, attachment, PostgreSQL 18 storage location, `PG_VERSION=18`, and initialized cluster markers. The volume was mounted read-only for inspection before startup.

**Disposition: verified compatible bakery volume, preserved and reused.** Compose recreated the stopped container to add its host-port mapping and retained the same named volume. PostgreSQL logs confirmed that it skipped initialization because a database already existed. Phase 5.6.3 added the test and shadow databases inside this cluster; see the [current environment isolation report](database-environments.md). The separate Windows service data directories remain unknown and untouched.

## Compose storage

The current Compose file defines one named volume for the existing PostgreSQL cluster. PostgreSQL 18 mounts it at `/var/lib/postgresql`, matching the official image's PostgreSQL 18 layout. The volume is labeled for Compose project `bakery-backend`, logical volume `postgres-dev-data`, and is attached to `postgres-dev`. Stopping the service preserves it. The logical test and shadow databases share this cluster and have no separate Docker volumes.

Docker volume inspection and read-only PG_VERSION checks passed. Windows PostgreSQL 14 and 18 service data and ownership remain inaccessible, and no backup was verified. The repository has general backup/restore policy in [data lifecycle](../data-lifecycle.md) and [database security](../database-security.md), but no project-specific PostgreSQL backup artifact or completed restore was found in the workspace.

## If the historical cluster is older than PostgreSQL 18

Keep the original container and storage intact. Do not point PostgreSQL 18 at the older cluster. First verify the cluster's `PG_VERSION`, ownership, data importance, application compatibility, and a restorable backup. A future, separately authorized plan may compare:

- Logical export with `pg_dump` and restore into new PostgreSQL 18 storage.
- `pg_upgrade` with both supported major-version binaries, a verified pre-upgrade backup, and a tested rollback path.
- A separate PostgreSQL 18 instance and new project-specific volume, leaving the old service and data untouched.

Any transfer, upgrade, or destructive cleanup requires explicit owner authorization after backup and verification planning. None was performed here.
