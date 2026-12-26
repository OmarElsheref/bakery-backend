# PostgreSQL upgrade and recovery plan

## Observed Windows services

Windows has two PostgreSQL services in `RUNNING` state with automatic startup:

| Registered service | Service binary and data path | Current evidence |
|---|---|---|
| `postgresql-x64-14` | PostgreSQL 14 `pg_ctl.exe`; data path `C:\Program Files\PostgreSQL\14\data` | Service registration identifies major version 14. `PG_VERSION` and directory ownership could not be read. |
| `postgresql-x64-18` | PostgreSQL 18 `pg_ctl.exe`; data path `C:\Program Files\PostgreSQL\18\data` | Service registration identifies major version 18. `PG_VERSION` and directory ownership could not be read. |

`netstat` shows PostgreSQL processes listening on all IPv4 interfaces at ports 5432 and 5433. The listener process IDs could not be mapped to the Windows service process IDs because process/service inspection was denied. The services' project ownership, databases, contents, actual data-cluster versions, and backup availability are therefore unknown. Neither service is considered a verified bakery-backend target.

## Recovery decision

Do not stop, reconfigure, connect to, or overwrite either Windows service as part of this assessment. Do not mount either Windows data directory as a Compose volume. In particular, never use a PostgreSQL 14 data directory directly with PostgreSQL 18. The bakery Compose service now uses its separately verified project volume; the Windows service data remains uninspected.

No data transfer or major-version upgrade was performed. A PostgreSQL 18 Windows service already being registered does not prove its database is empty, accessible, compatible with the bakery project, or safe to reuse.

## Required plan before any upgrade or reuse

1. Have an authorized Windows account identify which service owns each listener and confirm the configured service accounts and data directory ACLs. Read each `PG_VERSION` only after access is authorized. Confirm whether the service is project-owned and identify any important data before connecting.
2. Establish an encrypted, access-controlled backup with the appropriate PostgreSQL tool. For logical transfer, use a sufficiently recent `pg_dump`/`pg_dumpall`, preserve global roles and required objects, and restore into a separate new target. Validate the archive and perform a restore rehearsal before relying on it. PostgreSQL documents logical dumps as portable to newer versions; file-level data directories are major-version-specific ([SQL dump documentation](https://www.postgresql.org/docs/18/backup-dump.html)).
3. Consider `pg_upgrade` only after confirming the exact source cluster version, extensions, locale/encoding, binary compatibility, storage ownership, a tested backup, and rollback capacity. `pg_upgrade` reuses old cluster files and must use the exact verified old/new cluster paths; its availability does not authorize changing this installation ([PostgreSQL 18 `pg_upgrade`](https://www.postgresql.org/docs/18/pgupgrade.html)).
4. Prefer a separate PostgreSQL 18 target with newly created, project-specific storage when the old service must remain intact. Keep ports distinct and loopback-only. Do not transfer existing data without explicit owner authorization.
5. Validate the restored target's version, roles, schemas, migration state, representative data integrity, authentication, and application queries before considering any switch. Keep the original service and data unchanged until an owner-approved rollback window is complete.

The bakery development target is now recovered on its verified PostgreSQL 18 volume. This plan applies only if the owner later chooses to identify or migrate data from the separate Windows PostgreSQL 14/18 services. It does not authorize backup creation, connection, transfer, service changes, or a major-version upgrade.
