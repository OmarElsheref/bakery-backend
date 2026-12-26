# Phase 5.6 verification

## Result

**Status: Phase 5.6.1 owner approval recorded; Phase 5.6.2 development recovery and Phase 5.6.3 database target isolation are complete within scope.** The development database and existing volume were preserved; dedicated test and shadow targets and role isolation passed. Foundation schema and migration execution remain **BLOCKED** by residual design decisions, unverified migration replay behavior, and separate authorization. See the [Phase 5.6.3 verification](phase-5.6.3-verification.md), the [owner record](../final-review/foundation-schema-owner-approval.md), and the [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md).

No Prisma model, migration, migration script, seed, or business runtime behavior was added. Phase 5.6.1 made no database connection; Phase 5.6.2 configured the existing local connection and ran only read-only database checks.

## Repository assessment

- Installed Prisma CLI and Client are both **7.10.1**. PostgreSQL adapter and `pg` are pinned to **7.10.1** and **8.23.1** in `package.json`.
- `prisma/schema.prisma` contains only the existing PostgreSQL datasource and ESM client generator. There are no domain schema files or model definitions.
- `prisma/migrations/` contains only `.gitkeep`; there is no initial migration or local migration history to review.
- `prisma.config.ts` points to `prisma/migrations/`, uses `MIGRATION_DATABASE_URL` for development database commands, uses only `TEST_DATABASE_URL` in test mode, and configures `SHADOW_DATABASE_URL` for operations that need it.
- Existing npm scripts cover Prisma version, format, validate, and generate. Migration create/dev/status/deploy scripts do not yet exist.
- Phase 5.6.2 created the ignored local `.env` with the preserved development initialization settings. Phase 5.6.3 added separate runtime, migration, test, and shadow URLs; actual local credentials are not recorded here.
- The previous container had no host binding and its named volume was retained. Phase 5.6.2 verified `PG_VERSION=18`, reused the same volume, started the service on loopback port 5434, and inspected the empty application schema without reading business records. At that point test/shadow targets were not provisioned; Phase 5.6.3 later provisioned and verified both on the same cluster.

The safe, non-database command `npm.cmd run prisma:version` passed and reported Prisma CLI/Client 7.10.1 on Windows with Node.js 24.21.0 in the earlier Phase 5.6 assessment. No schema-format, validation, generation, build, lint, or regression command was run in Phase 5.6.1; this work only reconciles documentation.

## Phase 5.6.1 owner approval and residual design gate

Owner recommendation approval is **APPROVED** for FS-001–FS-018 within the qualifications recorded in the owner approval file. The approved foundation set is exactly `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, and `Branch`. `UserIdentifier` is the email/phone source; the Branch and RBAC relations are included as approved dependencies. The approved directions include Argon2id/12–128 verifier policy, verified identifier before normal login, DB UUIDv7 on PostgreSQL 18 (conditional verification), `TIMESTAMPTZ(3)` and DB-managed timestamps, dynamic RBAC/scopes, bilingual field changes, RESTRICT actions, reviewed named constraints/indexes/custom SQL, and three isolated target names.

This does not mean every proposed field default, status literal, transition, exact partial-index predicate, actor consistency rule or normalization algorithm is approved. The old Phase 4 documents retain proposal context; the [final foundation specification](../final-review/foundation-schema-final-specification.md) controls the current bounded field design. The [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md) counts 15 schema implementation decision/verification groups and separately lists registration/authentication work that is not required for the empty foundation schema.

| Candidate scope | Current approved direction | Still open / blocked detail |
| --- | --- | --- |
| User / UserIdentifier | UserIdentifier is canonical email/phone source; normal login needs verified identifier; lifecycle/history preserved. | Exact account/verification status values and transitions; email algorithm; identifier reuse/race/recovery policy; candidate defaults. |
| UserCredential | Optional one-to-one verifier; Argon2id, 12–128, version/change time. | Parameter benchmark, character count, rehash and invalidation are later authentication details. |
| Role / Permission / RolePermission | Dynamic entities, explicit grant history and active uniqueness. | Code catalogues, exact lifecycle values/predicates, sensitive-action approvals and actor/time checks. |
| UserRoleAssignment / Branch | BUSINESS/BRANCH shape and Branch FK; historical assignment; direct self-grant prevention; Branch field set approved. | Assignment/branch status values, transition and archive consistency, role-policy/application checks. |
| PostgreSQL/Prisma | PostgreSQL 18 and database UUIDv7/TIMESTAMPTZ(3) direction. | Actual server and installed-toolchain compatibility, exact DDL, custom SQL and trigger behavior. |
## Database and migration safety

The local development database target is verified in Phase 5.6.2. Its public schema has no application relations and no `_prisma_migrations` table. The repository migration directory still contains only `.gitkeep`. No reset, baseline, reconciliation, migration creation, deployment, or schema write was attempted.

Phase 5.6.3 verified the empty `bakery_test` and `bakery_shadow` databases, their owners, schema privileges, and positive/negative login isolation. No Prisma migration or shadow replay was run. The explicit shadow user has database-local schema authority; end-to-end replay permissions remain a future migration gate.

## Checks

| Check | Result |
| --- | --- |
| Installed Prisma version | Passed: 7.10.1 CLI and Client. |
| Owner recommendation approval | Passed for FS-001–FS-018 within scope and conditions; see owner record. |
| Schema formatting, validation, and generation for Phase 5.6 models | Not run: Phase 5.6.1 was documentation-only; executable schema work remains separately gated. |
| Initial migration generation and SQL review | Blocked: residual schema decisions, compatibility checks, and separate implementation authorization remain outstanding. |
| Development database schema inspection | Passed read-only in Phase 5.6.2: no application relations or migration history. No migration application was performed. |
| Test/shadow provisioning and cross-database connection isolation | Passed read-only/live connection checks in Phase 5.6.3; clean Prisma replay remains blocked because migrations were not authorized or run. |
| Build | **PASSED** in Phase 5.6.3. |
| Lint | **PASSED** in Phase 5.6.3. |
| Unit tests | **PASSED**: 35 files, 486 tests in Phase 5.6.3. |
| E2E tests | **PASSED**: 10 files, 86 tests in Phase 5.6.3. |
| Destructive operations, production access, Git/GitHub commands | None performed. |

## Required next steps

Complete the residual specification and compatibility decisions in [foundation-schema-remaining-decisions.md](../final-review/foundation-schema-remaining-decisions.md). Development/test/shadow target isolation is verified. Before a future migration, separately verify Prisma replay permissions on a disposable authorized database and establish a recovery procedure. Phase 5.6.4 and all migration work remain outside this phase.
## References

- [Phase 4 entity registry](../final-review/database-entity-registry.md)
- [Phase 4 database-design approval checklist](../final-review/database-design-approval-checklist.md)
- [Remaining database-design blockers](../final-review/remaining-blockers.md)
- [Identity and authorization decisions](../identity-authorization/open-decisions.md)
- [Customer, employee, and branch decisions](../customers-employees-branches/open-decisions.md)
- [Phase 5.5 verification](phase-5.5-verification.md)
