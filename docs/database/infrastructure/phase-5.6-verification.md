# Phase 5.6 verification

## Result

**Status: Phase 5.6.1 documentation reconciled; Phase 5.6.2 environment recovery is partially complete and blocked before database startup; executable schema and migration remain BLOCKED.** The owner explicitly approved FS-001–FS-018 for exactly eight foundation models, with no rejections or additional comments. The [owner record](../final-review/foundation-schema-owner-approval.md) and [final specification](../final-review/foundation-schema-final-specification.md) capture that separate scope. See the current [Phase 5.6.2 verification](phase-5.6.2-verification.md) for environment findings. Remaining statuses, defaults, predicates, SQL compatibility and environment checks are listed in the [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md).

No Prisma model, migration, migration script, seed, database record, or runtime behavior was added or changed. No database connection or database-dependent command was run.

## Repository assessment

- Installed Prisma CLI and Client are both **7.10.1**. PostgreSQL adapter and `pg` are pinned to **7.10.1** and **8.23.1** in `package.json`.
- `prisma/schema.prisma` contains only the existing PostgreSQL datasource and ESM client generator. There are no domain schema files or model definitions.
- `prisma/migrations/` contains only `.gitkeep`; there is no initial migration or local migration history to review.
- `prisma.config.ts` points to `prisma/migrations/` and resolves the runtime URL through the existing typed configuration. No shadow database is explicitly configured or verified.
- Existing npm scripts cover Prisma version, format, validate, and generate. Migration create/dev/status/deploy scripts do not yet exist.
- `DATABASE_URL` and `TEST_DATABASE_URL` are unset in the process environment. All supported local development and test `.env*` files are absent. `.env.example` is only a sample and does not identify an authorized live target.
- Phase 5.1 records that Windows denied publishing the development PostgreSQL host port, the dev container was stopped, and its named volume remains. The current database contents and migration history therefore cannot be verified; the database must not be assumed empty. The test-profile database has not been verified.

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

The intended database target is **unverified** because there is no configured local URL, the host-accessible dev service was previously blocked, and existing contents cannot be inspected safely. The migration history is unknown at the database level even though the repository migration directory is empty. No reset, baseline, reconciliation, migration creation, deployment, or schema introspection was attempted.

The shadow database is also **unverified**: no isolated disposable shadow target or permissions were established. The test database is not a substitute and was not used. These checks must be completed only after the design approval gate is satisfied and before running Prisma migration commands.

## Checks

| Check | Result |
| --- | --- |
| Installed Prisma version | Passed: 7.10.1 CLI and Client. |
| Owner recommendation approval | Passed for FS-001–FS-018 within scope and conditions; see owner record. |
| Schema formatting, validation, and generation for Phase 5.6 models | Not run: Phase 5.6.1 was documentation-only; executable schema work remains separately gated. |
| Initial migration generation and SQL review | Blocked: residual schema decisions, compatibility checks, and separate implementation authorization remain outstanding. |
| Migration application, status, and actual PostgreSQL schema inspection | Blocked: target and existing database state are unverified. |
| Shadow database verification and clean replay | Blocked: no isolated disposable shadow/test target is verified. |
| Build, lint, unit tests, and E2E tests | Not run: no source or schema changes were made. |
| Destructive operations, production access, Git/GitHub commands | None performed. |

## Required next steps

Complete the residual specification and compatibility decisions in [foundation-schema-remaining-decisions.md](../final-review/foundation-schema-remaining-decisions.md). The owner separately authorized Phase 5.6.2 environment recovery; its current assessment is documented in [phase-5.6.2-verification.md](phase-5.6.2-verification.md) and remains blocked until Docker Engine and existing storage can be inspected safely. Schema authoring and migration execution remain separately gated by the residual design decisions and verified targets. Phase 5.6.3 has not started.
## References

- [Phase 4 entity registry](../final-review/database-entity-registry.md)
- [Phase 4 database-design approval checklist](../final-review/database-design-approval-checklist.md)
- [Remaining database-design blockers](../final-review/remaining-blockers.md)
- [Identity and authorization decisions](../identity-authorization/open-decisions.md)
- [Customer, employee, and branch decisions](../customers-employees-branches/open-decisions.md)
- [Phase 5.5 verification](phase-5.5-verification.md)
