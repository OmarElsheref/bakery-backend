# Phase 5.6.4.1 — Final foundation schema readiness and credential hardening assessment

**Date:** 2026-12-26  
**Result:** Assessment complete. No executable schema, migration, seed, credential rotation, or database mutation was performed.  
**Next phase:** Phase 5.6.4.2 is **BLOCKED**; stop here until the owner resolves the listed decisions and separately authorizes the next step.

## 1. Executive summary

The owner's explicit approval of FS-001–FS-018 is recorded accurately and was checked against the original Phase 5.6.1 authorization text: all eighteen were approved, none rejected, and no extra comment was supplied. The approval is limited to those recommendations and their stated conditions. It does not approve candidate lifecycle values, defaults, SQL predicates, role codes, security rules, every field detail, or ADR-025 as a whole.

The approved initial foundation scope is exactly eight dependency-complete tables: `users`, `user_identifiers`, `user_credentials`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, and `branches`. No approved mandatory FK reaches a ninth model. The current documentation records 100 proposed field rows across the eight models, but material details remain proposed or unresolved; the field specification is not yet executable or fully owner-approved.

The live local PostgreSQL environment is healthy and isolated: PostgreSQL 18.7, the existing `postgres-dev` container, loopback port 5434, and the preserved named volume. Four allowed role/database connections passed; all eight forbidden cross-database attempts returned `42501`. All three public schemas have no application relations or functions and no `_prisma_migrations` table. The administrator password still matches the template placeholder, so administrator credential hardening remains open.

Two additional migration-safety findings block later CLI use: Prisma 7.10.1 supports datasource URL overrides on some database commands and a global alternate-config flag, neither rejected by the current project resolver; and the resolver does not verify the live server/database/user immediately before Prisma connects. In addition, the current default ACL would grant `bakery_app` DML on a future Prisma migration-history table unless a migration explicitly excludes it or grants runtime access by an application-table allowlist.

No shadow reset or replay was run. Shadow ownership and schema privileges are suitable for a future authorized attempt, but replay remains **NOT_VERIFIED** until a reviewed migration exists and an authorized replay is performed.

## 2. Approval and repository evidence

The source approval text, [owner approval record](../final-review/foundation-schema-owner-approval.md), [foundation approval package](../final-review/foundation-schema-approval-package.md), [final specification](../final-review/foundation-schema-final-specification.md), [remaining decisions](../final-review/foundation-schema-remaining-decisions.md), [canonical dictionary](../final-review/canonical-data-dictionary.md), [relationship registry](../final-review/relationship-registry.md), [master ERD](../final-review/master-database-erd.md), [approval checklist](../final-review/database-design-approval-checklist.md), [ADR-025](../../decisions/025-consolidated-database-design-baseline.md), and relevant identity/branch source schemas were inspected.

The standalone `docs/database/infrastructure/phase-5.6.1-verification.md` file does not exist. The scoped decision evidence is in `foundation-schema-owner-approval.md` and the consolidated `phase-5.6-verification.md`. Phase 5.6.2 and Phase 5.6.3 verification documents exist and were compared with the current live state. Phase 5.6.2 and 5.6.3 statements are historical evidence; the read-only checks below are the current independent verification.

| Approval category | Current status | Meaning |
|---|---|---|
| FS-001–FS-018 owner approval | **APPROVED** | Approved within the scope and conditions in the owner record. |
| Approved recommendation with implementation condition | **CONDITIONAL** | PostgreSQL/UUID and Prisma representation/DDL require compatibility and generated-SQL verification. The server and tool version are now verified, but exact future DDL is not. |
| Derived implementation detail | **PROPOSED** | Physical types/lengths, names, candidate checks, index names, and SQL mechanics are not automatically owner-approved merely because the package documents them. |
| Unapproved schema detail | **BLOCKED** | RD-001–RD-014 contain unresolved value sets, transitions, defaults, predicates, nullability, and SQL details. |
| Deferred business/authentication policy | **DEFERRED** | Profile/consent, retention, Argon2id tuning, and status history remain outside the initial migration but gate later features. |
| Environment blocker | **BLOCKED** | Weak bootstrap admin credential is not rotated; Prisma invocation overrides and the missing live identity preflight remain migration-safety gaps. |
| Migration blocker | **BLOCKED** | No migration exists; decisions, CLI invocation protection, migration-history ACL exclusion, generated DDL review, and separate authorization are required. |

ADR-025 remains **Proposed for owner review; not accepted**. The FS approval record explicitly says it is not blanket approval of all decisions covered by ADR-025; relevant identity, branch, privacy, operations, and business questions remain unresolved.

## 3. Approved eight-model scope and dependency completeness

| Model | PostgreSQL table | Foundation FKs | Dependency result |
|---|---|---|---|
| `User` | `users` | None | Root. |
| `Permission` | `permissions` | None | Root. |
| `Role` | `roles` | Optional self-FK `based_on_role_id`; optional creator FK to `users` | Both targets are in scope. |
| `Branch` | `branches` | Optional archive-actor FK to `users` | Target is in scope. |
| `UserIdentifier` | `user_identifiers` | Required `user_id` to `users` | Target is in scope. |
| `UserCredential` | `user_credentials` | Required unique `user_id` to `users` | Target is in scope. |
| `RolePermission` | `role_permissions` | Required `role_id` to `roles`, `permission_id` to `permissions`; optional grant/approver actors to `users` | All targets are in scope. |
| `UserRoleAssignment` | `user_role_assignments` | Required `user_id`/`role_id`; required `branch_id` iff BRANCH; actor/approver/revoker FKs to `users` | All targets are in scope; Branch is an approved dependency. |

Recommended create order: `users`; `permissions`; `roles`; `branches`; `user_identifiers` and `user_credentials`; `role_permissions`; `user_role_assignments`. The FKs use `ON DELETE RESTRICT ON UPDATE RESTRICT` per FS-016. A self-FK is satisfied within `roles` after its referenced table is created.

Sessions, refresh tokens, verification/recovery records, customer/employee profiles, employee-branch membership, legal consent, security/audit history, and all business tables are excluded. They are not mandatory dependencies in the approved FK graph. If a future implementation finds a required dependency, record a scope decision; do not silently add a ninth model.

## 4. Field-level completeness and unresolved specification

The [final specification](../final-review/foundation-schema-final-specification.md) lists the proposed Prisma name, PostgreSQL column, Prisma/native type, nullability/default, key/index/check participation, meaning, and approval caveat for each of the eight tables. Its physical field proposals total 100 fields. This is useful as a review baseline but is **not** a fully approved DDL contract.

The following details remain unresolved or only proposed:

- All account, verification, role, permission, grant, assignment, and branch status values/transitions, initial states, terminal states, and timestamp pairings; whether statuses use text with CHECK or PostgreSQL ENUM.
- `preferredLanguage` allowed set and whether it is required at creation; `en`/`ar` is a source candidate, not an approved exact set.
- Email normalization details (whitespace, local-part case, Unicode/IDNA/domain treatment); provider alias rewriting is not approved. Phone E.164 is approved, but parsing/metadata rules remain.
- Whether `UserIdentifier.displayValue` exists; candidate defaults for `loginEnabled`, `isPrimary`, and `identifierRevision`; identifier row mutability/revision and reuse/reassignment behavior.
- Defaults and transaction update semantics for `authorizationVersion`, `hashFormatVersion`, and `credentialVersion`; all initial value `1` defaults are candidates.
- Role/permission code grammar and cross-field consistency; candidate boolean defaults for `Role.isSystem`, `Role.isProtected`, and `Permission.isProtected`; no catalogue/seed row is approved.
- Which grants/assignments require independent approval, whether approver must differ from actor, nullability of actor IDs, required reasons, approval/revocation time pairs, and exact active states for partial uniqueness.
- Branch code normalization/reuse, country validation mechanism, bilingual Unicode-whitespace definition, contact validation, and IANA timezone validation implementation. Candidate field limits and `numeric(9,6)` coordinates still need confirmation as exact field-level choices.
- Exact trigger function/name/schema/privilege/clock semantics and returned `updated_at` behavior; reviewed SQL and Prisma drift handling.
- Exact generated DDL for database UUIDv7 defaults, all FKs/names/actions, partial indexes, CHECK constraints, and trigger functions.
- Lifecycle timestamps/history need a final consistency matrix: User has no status-change time; Role has `archivedAt` but no archive actor; Permission has `deprecatedAt` but no actor; Branch has archive actor/time; identifier, grant, and assignment state/time pairs are candidates only. No separate status-history table is in the approved scope.

Required Arabic and English role/permission/branch fields remain required by the owner-approved FS-014: `Role.displayNameEn` and `displayNameAr`, `Permission.descriptionEn` and `descriptionAr`, `Branch.nameEn` and `nameAr`. Optional Role and Branch descriptions remain nullable as their source definitions state. The existing bilingual API message architecture is unchanged.

## 5. Status and lifecycle candidate review

The values below are existing candidates, **not approved stored vocabularies**. The source specification includes a detailed transition table; no transition may be implemented as owner-approved policy until the owner confirms it.

| Field | Existing candidate values | Approved concept | Open owner decision |
|---|---|---|---|
| `User.accountStatus` | `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED` | Explicit controlled account lifecycle; login also requires an eligible verified identifier. | Exact values, initial state, transitions, terminality, and status evidence. |
| `UserIdentifier.identifierKind` | `EMAIL`, `PHONE` | Both labels are approved. | Physical representation and exact normalization contract. |
| `UserIdentifier.verificationState` | `UNVERIFIED`, `VERIFIED`, `REJECTED` | Verification before normal login is approved. | Exact states/transitions and `verifiedAt` consistency. |
| `Role.roleStatus` | `ACTIVE`, `ARCHIVED` | Dynamic role definitions and history preservation approved. | Values, reactivation, existing assignment treatment, and archive time. |
| `Role.scopePolicy` | `BUSINESS_ONLY`, `BRANCH_ONLY`, `BUSINESS_OR_BRANCH` | Scope compatibility requirement approved. | Exact role policy vocabulary and representation. |
| `Permission.permissionStatus` | `ACTIVE`, `DEPRECATED` | Permission catalogue and protected definitions approved. | Exact lifecycle and existing grant effect. |
| `RolePermission.grantStatus` | `ACTIVE`, `REVOKED` | Historical grant/revoke, regrant as a new row, and one active grant approved. | Exact active predicate and actor/approver/time consistency. |
| `UserRoleAssignment.scopeType` | `BUSINESS`, `BRANCH` | Both labels and branch null-shape/FK rule approved. | Representation; role compatibility is a future application transaction. |
| `UserRoleAssignment.assignmentStatus` | `PENDING_APPROVAL`, `ACTIVE`, `REVOKED`, `EXPIRED`, `DENIED` | Historical assignment, scoped uniqueness, no direct self-grant approved. | Values/transitions, active predicate, expiry worker/transaction, and approval fields. |
| `Branch.branchStatus` | `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, `ARCHIVED` | Explicit lifecycle distinct from calculated opening status approved. | Initial state, transition/terminality, archive actor/time pairing. |
| `User.preferredLanguage` | `en`, `ar` | A stored interface preference is proposed. | Supported set and no-default/creation behavior. |

The recommendation is to use `text` plus named CHECK constraints for mutable lifecycle vocabularies, but that representation is not owner-approved. Candidate partial indexes must use durable state predicates and never `now()`; expiry should become an explicit persisted transition.

## 6. Identity, credential, RBAC, and Branch invariants

### Identifier and credential rules

- `UserIdentifier` is the only source for account email/phone. Neither field nor a full name is added to `User`.
- Email and phone identifiers are retained as separate rows; verification must target the exact identifier row/revision. Email and phone verification are required before their corresponding normal login. Unverified identifiers cannot be login-enabled.
- Phone normalization uses E.164. Email canonicalization must be deterministic and case-insensitive per the existing proposal, with no provider-specific alias rewriting. Exact Unicode/IDNA/whitespace behavior remains for owner decision.
- PostgreSQL can enforce kind/status checks, verified-time consistency, login-enabled implies verified, retired rows not login-enabled, one active primary per user/kind, and uniqueness of active login keys with a partial unique index. The application must serialize identifier claim/reassignment, proof races, recovery eligibility, and account state checks.
- `UserCredential` is optional one-to-one with `User`. Store only an Argon2id verifier; approved password length is 12–128 characters with no truncation. Cost parameters, character-count definition, rehash, and invalidation behavior are later authentication decisions. The schema stores no raw password.

### RBAC and Branch scope

- Dynamic `Role`, backend-owned `Permission`, explicit `RolePermission` history, and multi-assignment `UserRoleAssignment` are approved. Guest is not persisted; there is no tenant key or single role field on User.
- BUSINESS assignments require null `branchId`; BRANCH assignments require a valid Branch FK. Separate active uniqueness keys are `(user_id, role_id)` and `(user_id, role_id, branch_id)` after the active status predicate is approved.
- PostgreSQL can enforce those row-local FKs/checks, direct self-grant prevention, and partial uniqueness. Future transactions must enforce Role scope compatibility, active employee membership in a branch, grant authority, distinct approval rules, indirect escalation prevention, authorization-version fan-out, and last-Super-Admin safeguards.
- No employee membership, role-history, status-history, or audit model is added. The owner must approve the future history/audit contract before implementing privileged lifecycle workflows.

## 7. PostgreSQL types, timestamps, and Prisma compatibility

The exact installed versions reported locally are PostgreSQL 18.7, Prisma CLI/client/adapter 7.10.1, `pg` 8.23.1, Node 24.21.0, and TypeScript 6.0.3. `uuidv7()` returned a native UUID and the server reported UUID version 7. Owner-approved strategy remains database-generated native UUIDv7; do not substitute Prisma/application-generated UUIDv4.

`TIMESTAMPTZ(3)` and UTC instant handling are approved. Creation timestamps are database-defaulted, and `updated_at` is trigger-owned; do not add competing Prisma `@updatedAt`. The trigger and clock semantics remain open. Native PostgreSQL UUID, text/varchar/char, decimal/numeric, timestamps, ordinary PK/unique/FK constraints, explicit RESTRICT actions, and mapped names have Prisma representations. Multi-file schema layout is supported by the configured schema directory, which currently contains only the root model-free schema.

Prisma 7's feature matrix says PostgreSQL CHECK constraints are not represented in Prisma schema/Migrate; partial indexes have schema syntax behind the `partialIndexes` Preview feature. Do not enable a preview automatically. Prefer reviewed SQL for named CHECKs and required partial unique indexes. Triggers/functions also require reviewed SQL and explicit drift-preservation procedures. The exact future schema cannot be validated while it contains no models. See [Prisma compatibility](../final-review/prisma-compatibility.md).

## 8. First migration SQL and privilege strategy

Once owner decisions are closed and the next implementation is authorized, migration content must include:

1. Create the eight tables in the dependency order in §3, with native UUID primary keys and reviewed `uuidv7()` database defaults.
2. Add all explicit NOT NULL/unique/FK constraints and `ON DELETE RESTRICT ON UPDATE RESTRICT` actions.
3. Add owner-approved status, scope, version, coordinate, phone, bilingual, identifier verification, date, archive and self-reference CHECK constraints with stable names.
4. Add reviewed partial unique indexes for active login identifiers, active primary identifiers, active RolePermission pairs, and separate BUSINESS/BRANCH assignments, using only approved durable predicates.
5. Add only justified ordinary lookup indexes from the final registry; confirm names and query use.
6. Create the shared trigger function and one trigger per model with `updated_at`; use database-owned creation defaults and test both Prisma and direct SQL writers.
7. Verify `pg_constraint`, `pg_indexes`, trigger catalog, UUID default expression, FK actions, and timestamp precision after a safe replay.

The development migration must connect as `bakery_migrator` to `bakery_dev`; test and shadow objects are owned by their respective database-local owner roles. Prisma's `public."_prisma_migrations"` table is expected to be owned by the role that creates it (`bakery_migrator` on dev). Current `ALTER DEFAULT PRIVILEGES` for that role grant `bakery_app` CRUD on every future public table and USAGE/SELECT on every future sequence. Therefore a future workflow must explicitly revoke all `bakery_app` privileges on `_prisma_migrations` and verify them false, and define exclusions for any other infrastructure table. A safer alternative is to replace blanket defaults with explicit application-table allowlist grants. No default ACL change or table creation occurred during this assessment.

## 9. Current database and credential verification

### Environment identity

| Item | Current read-only result |
|---|---|
| Docker service/container | `postgres-dev` / `bakery-backend-postgres-dev-1`; running and healthy. |
| Image and endpoint | `postgres:18.7-bookworm`; `127.0.0.1:5434` to 5432. |
| Storage | Existing `bakery-backend_postgres-dev-data` mounted at `/var/lib/postgresql`; preserved. |
| Databases and owners | `bakery_dev` / `bakery_dev_user`; `bakery_test` / `bakery_test_user`; `bakery_shadow` / `bakery_shadow_user`. |
| Admin role | `bakery_dev_user` authenticates to `bakery_dev`; existing superuser/CREATEDB/CREATEROLE/REPLICATION/BYPASSRLS attributes unchanged. |
| Restricted roles | All four can log in, are non-superusers without CREATEDB/CREATEROLE/REPLICATION/BYPASSRLS and have zero role memberships. |
| `public` schema grants | `bakery_app` has USAGE but no CREATE on dev; migrator has USAGE/CREATE on dev. Test and shadow owners have USAGE/CREATE on their own schemas via `pg_database_owner`. No role can use another database schema. |
| PUBLIC | CONNECT and TEMPORARY are revoked on all three databases. Runtime role TEMP is false. |
| Default ACLs | Dev has the expected `bakery_migrator` default table/sequence grants to `bakery_app`; test and shadow have no per-schema default ACL entries. |
| Objects | Zero public application relations and zero public functions in each target; no `_prisma_migrations` in any target. |
| Live connections | Four expected `current_database()`/`current_user` identities passed. Eight unauthorized connections failed with SQLSTATE `42501`. |
| UUID | PostgreSQL 18.7 `uuidv7()` exists and `uuid_extract_version` returned 7. |

Catalog tables report `bakery_app` and `bakery_migrator` CONNECT only on `bakery_dev`, `bakery_test_user` only on `bakery_test`, and `bakery_shadow_user` only on `bakery_shadow`. The existing bootstrap admin's superuser bypass is unchanged and is not an application-role grant.

### Administrator hardening

The local `.env` is ignored and contains the administrator setting plus four role-specific URLs. `.env.example` is a tracked placeholder template. `compose.yaml` injects `POSTGRES_USER`, `POSTGRES_DB`, and `POSTGRES_PASSWORD` when the container is created; it does not rotate the initialized PostgreSQL role. The live container's three initialization values matched the ignored `.env` values when compared in memory, but the password still equals the example placeholder. No password or complete URL was printed. Four stale `TEST_POSTGRES_*` values remain in local `.env` but are not referenced by Compose/application source.

The owner-approval-ready procedure is in [local database credential rotation](local-database-credential-rotation.md). It uses an independent CSPRNG secret, interactive `psql` `\\password`, ignored local configuration, new-connection verification, all four restricted identities, all eight denials, and catalog/volume preservation checks. No rotation was executed. Administrator hardening is **BLOCKED pending explicit owner approval**.

## 10. Migration target safety and shadow replay

The configured runtime and migration URLs intentionally target the same development database with separate logins. Test and shadow URLs target separate named databases. The validator compares endpoint/database identity rather than credentials/schema names, requires `TEST_DATABASE_URL` in test mode with no fallback, requires the explicit shadow URL for shadow-dependent commands, and refuses project database commands under `NODE_ENV=production` when this config is loaded.

These checks are not a complete CLI invocation boundary. Prisma 7.10.1 supports `--url` overrides for `migrate dev`, `db pull`, and `db push`; the global `--config` option can bypass the project config entirely. The current helper does not reject those options. It also validates URL targets statically rather than querying the exact connection's `current_database()`, `current_user`, and server identity immediately before Prisma executes. Before future CLI use, a reviewed wrapper/entrypoint must reject override flags/config selection, select only an approved command/environment, and perform a live identity preflight. No migration command was run.

`bakery_shadow_user` owns only the isolated shadow database, has schema USAGE/CREATE via `pg_database_owner`, is not superuser and has no CREATEDB/CREATEROLE, and cannot connect to dev/test. The Prisma config supplies `SHADOW_DATABASE_URL` for `migrate dev` and migration-based `migrate diff`. These grants are consistent with a manually configured shadow database, but only a real Prisma migration replay could confirm soft-reset behavior and required DDL. No migration exists, and no shadow reset/replay was triggered. Shadow replay is **NOT_VERIFIED**.

## 11. Prisma Client and lifecycle blockers

| Capability | Current state | Blocked by missing executable schema? |
|---|---|---|
| Prisma Client generation | The existing generated client is valid but model-free; `prisma:version` confirms 7.10.1. The current generator can produce an empty client. | Model delegates and model-backed generation are blocked until approved schema files are implemented. |
| `PrismaService` | Implemented as the generated-client subclass with adapter injection and lifecycle ownership. | The class can exist and connect without models; model queries are blocked. |
| PostgreSQL adapter initialization | Implemented using `PrismaPg`/`pg.Pool` configuration. | No; a basic connection and read-only `SELECT 1` do not require application tables. Phase 5.6.4.1 verified role connections with `pg`, not a new live PrismaService smoke test. |
| Connection lifecycle/retry/shutdown | Implemented and covered by the Phase 5.5 unit and mocked E2E checks. | No for connect/retry/disconnect semantics; live integration still needs a safe authorized smoke check. |
| Startup readiness | The configured production path connects and runs a read-only `SELECT 1` before listening. | No for connectivity readiness; persistence features still need tables. No DB-specific health indicator is claimed. |
| Database-dependent integration tests | Test database exists and is empty. | Model/table integration tests are blocked until the schema is applied in a separately authorized way. Do not run them against the empty DB. |

After a schema implementation is authorized: validate/format the actual multi-file schema; generate the model-backed client; inspect migration SQL/custom objects and privileges; verify clean application in disposable dev/test targets; perform approved shadow replay; run database-dependent constraints, Prisma CRUD, lifecycle, and role-isolation tests; then verify app startup/readiness and graceful shutdown with the real adapter. No placeholder models are needed.

## 12. Separate readiness gates

| Gate | Status | Reason |
|---|---|---|
| Owner recommendation approval | **APPROVED** | FS-001–FS-018 are explicitly authorized within scope and conditions. |
| Final field-level schema approval | **BLOCKED** | RD-001–RD-014 and exact field/predicate/trigger details remain unresolved. |
| Foundation schema dependency completeness | **READY** | The eight approved models contain all mandatory FKs; no ninth model was discovered. |
| PostgreSQL environment readiness | **READY** | Live PostgreSQL 18.7, existing healthy service, original volume, loopback endpoint and UUIDv7 were verified. |
| Database isolation readiness | **READY** | Four positive identity checks and eight `42501` denials passed; no app objects exist. |
| Administrator credential hardening | **BLOCKED** | Existing admin password matches the local template placeholder; rotation was not authorized or performed. |
| Prisma feature compatibility | **CONDITIONALLY_READY** | Toolchain/server/native feature baseline is verified; exact model DDL, custom SQL, and drift behavior are not. |
| Executable schema implementation readiness | **BLOCKED** | Owner field decisions and exact representation choices remain open. |
| Migration generation readiness | **BLOCKED** | No models; owner decisions; CLI override/preflight gap; migration-history ACL exclusion; custom SQL review. |
| Migration execution readiness | **BLOCKED** | All generation blockers plus separate authorization and reviewed recovery procedure. |
| Shadow replay verification | **NOT_VERIFIED** | No migration exists and no replay/reset was run. |
| Generated Prisma Client readiness | **BLOCKED** for model-backed use | Existing generated client is model-free. |
| Readiness for Phase 5.6.4.2 | **BLOCKED** | Resolve schema and CLI/ACL gates; obtain explicit authorization. |

## 13. Files and verification

Created/updated documentation in this phase:

- [Phase 5.6.4.1 verification](phase-5.6.4.1-verification.md)
- [Local database credential rotation plan](local-database-credential-rotation.md)
- [Foundation schema remaining decisions](../final-review/foundation-schema-remaining-decisions.md)
- [Foundation schema final specification](../final-review/foundation-schema-final-specification.md)
- [Phase 5.6 consolidated verification](phase-5.6-verification.md)
- [Prisma compatibility review](../final-review/prisma-compatibility.md)
- Database and infrastructure indexes, decision register, and roadmap

| Check | Result |
|---|---|
| Owner authorization record compared with original Phase 5.6.1 instruction | **PASSED**; all 18 IDs approved, none rejected, no extra comments. |
| Container identity, health, image, port, and volume | **PASSED**, read-only Docker inspect. |
| Admin and restricted role catalog attributes / membership | **PASSED**, read-only catalogs; no secrets emitted. |
| Four permitted connections | **PASSED**; expected database, user, PostgreSQL 18.7 and UUID version 7. |
| Eight cross-database connection denials | **PASSED**; each SQLSTATE `42501`. |
| Public schema relations/functions/migration history | **PASSED**; empty across all three databases. |
| PUBLIC database ACL and schema privileges/default ACL | **PASSED**; current values documented, including the migration-history exclusion gap. |
| Prisma version | **PASSED**; local `prisma:version` reports CLI/client/adapter 7.10.1; no DB connection. |
| Current model-free Prisma validation | **PASSED**; `prisma validate` loaded the existing directory and found the current model-free schema valid. This does not validate the eight proposed models or their DDL. |
| Prisma models/migrations/shadow replay | **NOT RUN** by scope. |
| Internal Markdown links in changed documentation | **PASSED**; 217 relative local links checked, zero missing targets. |
| Build, lint, unit tests, E2E tests | **NOT RUN** because this phase changed documentation only. Prior passing test results remain historical evidence, not a new run. |
| Credential rotation / database DDL / application data writes | **NOT PERFORMED**. |

No executable Prisma schema, migration, migration command, application code, seed, or database object was added or changed. No production connection or Git/GitHub operation was made.

## 14. Required owner actions before the next phase

1. Review and answer RD-001–RD-014 in the [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md); approve or replace each candidate value/predicate explicitly.
2. Decide whether to authorize rotation of the local `bakery_dev_user` administrator credential using the separate safe plan. Rotation is not required to use the restricted migration role, but the credential remains a known local hardening issue.
3. Require an implementation change for Prisma CLI override protection and a live database-identity preflight before any database command is exposed.
4. Approve the runtime privilege strategy for `_prisma_migrations` and any other infrastructure tables; verify future catalog grants explicitly.
5. Separately authorize the next phase. Until then, do not implement schema, create migrations, run migrations, or reset/replay the shadow database.
