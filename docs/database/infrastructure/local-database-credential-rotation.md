# Local PostgreSQL administrator credential handling and rotation plan

**Assessment date:** 2026-12-26. **Rotation status:** NOT PERFORMED; explicit owner approval is required before changing the existing role password.

## Current credential locations and findings

| Location | What it contains / uses | Finding |
|---|---|---|
| Ignored local `.env` | `POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD`, plus the four role-specific connection URLs. | The current administrator password value matches the placeholder in `.env.example`. It was not printed. Authentication with that value succeeded in a new read-only connection. |
| Tracked `.env.example` | Compose initialization values and connection URL placeholders. | `POSTGRES_PASSWORD` is a known weak template placeholder; it is not a safe password. Never copy the example value into a real initialized cluster. |
| `compose.yaml` | Substitutes `POSTGRES_USER`, `POSTGRES_DB`, and `POSTGRES_PASSWORD` into the `postgres-dev` container environment during container creation. | The container's three values matched the local `.env` values when compared in memory. No value was output. |
| Running PostgreSQL role | Existing `bakery_dev_user`, database owner for `bakery_dev`. | The role is an existing superuser with CREATEDB, CREATEROLE, REPLICATION and BYPASSRLS attributes. These attributes were not changed. It has no role memberships. |
| Local provisioning scripts | Repository scripts that use bootstrap administrator credentials. | No standalone provisioning/rotation script was found. Compose is the only executable project config that consumes the three `POSTGRES_*` initialization variables. |
| Legacy local test variables | Four `TEST_POSTGRES_*` names remain in the ignored `.env`. | No Compose or application source reference was found. They were not used for the verified connections and were not changed. |

`POSTGRES_PASSWORD` is an initialization setting for an empty PostgreSQL data directory. Updating it in Compose or `.env` does **not** change the password stored on an already initialized PostgreSQL role. Changing the role password also does not require deleting or reinitializing the data volume.

The four restricted credentials remain independent in the ignored `.env`: `bakery_app`, `bakery_migrator`, `bakery_test_user`, and `bakery_shadow_user`. Their passwords were not printed, rotated, or replaced as part of the administrator assessment.

## Owner-approval-ready rotation procedure

Perform this only after the owner explicitly authorizes rotation of `bakery_dev_user`. Keep the current `bakery-backend_postgres-dev-data` volume and the existing `postgres-dev` service.

1. Generate one independent high-entropy password from a cryptographically secure random source (at least 32 random bytes, encoded as URL-safe text). Store it in the owner's password manager before changing PostgreSQL. Do not use the `.env.example` value, reuse a restricted-role password, or generate it with a timestamp/ordinary PRNG.
2. Confirm the intended container identity, healthy state, image and mounted volume using read-only Docker inspection. Do not run volume removal, initialization, reset, restore, or migration commands.
3. Open an interactive `psql` session over the existing local container/socket or the verified loopback endpoint, with no password in the command line. Confirm `current_database()`, `current_user`, and server version. Do not enable SQL statement logging or shell tracing.
4. At the interactive `psql` prompt, use PostgreSQL's `\password bakery_dev_user` command. Enter the new password twice at the hidden prompt. `\password` avoids putting the plaintext in a SQL statement, command argument, or SQL history. Keep this authenticated session open until configuration synchronization and a new connection have succeeded.
5. Immediately replace only `POSTGRES_PASSWORD` in the ignored local `.env` with the same password using a local editor that does not log the field contents. Keep all four role-specific URLs byte-for-byte unchanged. Do not put the password in a tracked file, Compose YAML, a migration, a terminal command, PowerShell history, or a support transcript.
6. From a **new** connection that reads the updated local setting, authenticate as `bakery_dev_user` and query only `current_database()`, `current_user`, server version, and a harmless `SELECT 1`. Do not echo the URL or password. Confirm the result is the expected local development target.
7. Reconnect using the existing four restricted URLs and verify their expected identities: `bakery_app@bakery_dev`, `bakery_migrator@bakery_dev`, `bakery_test_user@bakery_test`, and `bakery_shadow_user@bakery_shadow`. Repeat the eight cross-database denial checks and require SQLSTATE `42501` for every unauthorized target.
8. Compare database owners, role flags/memberships, database and schema privileges, default ACLs, public relation/function counts, and migration-history presence with the pre-rotation assessment. A password-only change must not alter those items.
9. Confirm the original volume name is still mounted and the existing container remains healthy. Do not recreate the volume. A later Compose recreation is not needed to change the PostgreSQL role password; the ignored `.env` value is synchronized so that future container configuration does not carry a stale initialization setting.

### Exposure controls

- Do not use `ALTER ROLE ... PASSWORD 'plaintext'` in a shell command, a scripted SQL file, or a command-line URL.
- Do not place the new value in a process argument, command substitution, shell variable printed with `Set-PSDebug`, verbose logs, environment dump, or terminal transcript.
- Do not use `docker inspect` output that prints the complete container environment. Compare required values in memory and emit match booleans only.
- Do not copy the full `.env`, a credential-bearing URL, or password-manager export to the repository, clipboard history, issue, or documentation.
- Keep `.env` ignored and verify only its ignored-file rule from `.gitignore`; do not run Git commands.

## Recovery if synchronization fails

| Failure point | Safe recovery |
|---|---|
| Interactive password change fails before PostgreSQL accepts it | Keep `.env` unchanged. Confirm old administrator authentication with a new connection. Resolve the interactive/session error, then retry only after the owner-approved new value is safely available. |
| PostgreSQL accepted the new password, but `.env` update failed | Keep the existing `psql` session open and keep the generated value in the password manager. Retry the local `.env` edit. Do not restart or recreate the container while settings are out of sync. |
| PostgreSQL accepted it, but a fresh new-password connection fails | Use the still-open authenticated session to run `\password bakery_dev_user` again with a new known value, then synchronize `.env`. If no authenticated session remains, use the owner's authorized local PostgreSQL administrator recovery path; never delete/reinitialize the volume. |
| A restricted URL or a `42501` cross-database check changes unexpectedly | Stop the rotation workflow. Do not rotate any restricted role or broaden grants as a workaround. Preserve current sessions and inspect the exact role/catalog/config difference read-only before any corrective change. |
| Compose configuration and local `.env` no longer match | Do not change database objects or replace the volume. Synchronize the local initialization setting to the authenticated role value first; a Compose setting alone cannot rotate the role. Any container recreation requires a separately reviewed operational step and must preserve the existing named volume. |

## Current verification snapshot

- Administrator authentication succeeded with a newly opened connection; `POSTGRES_PASSWORD` in `.env` still equals the `.env.example` placeholder.
- The existing container environment and `.env` initialization user/database/password values match, but the value is weak and must not be treated as production-ready.
- Four restricted connections passed identity checks; eight unauthorized cross-database attempts returned `42501`.
- Database ownership, roles, memberships, schema grants, default ACLs, empty public schemas, and PostgreSQL UUIDv7 support were inspected read-only.
- No password was rotated; no role, owner, privilege, volume, container, database object, or application data was changed.

## Readiness

Administrator credential hardening is **BLOCKED pending owner approval and execution of the rotation**. The local target is development-only. The existing bootstrap superuser must never be used by application runtime or ordinary migration connections; those use the separate least-privilege roles. This assessment does not grant authority to rotate credentials or change database roles.
