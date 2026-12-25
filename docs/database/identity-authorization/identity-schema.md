# Identity Schema: Users and Login Identifiers

> **Status: Phase 4.2 proposal with a bounded Phase 5.6.1 owner-approved foundation subset.** Customer and Employee profiles are deferred. Exact identifier normalization/reuse/recovery and lifecycle status values remain open.

**Phase 5.6.1 reconciliation:** The owner later approved bounded foundation recommendations FS-001–FS-008 and FS-009–FS-013. `UserIdentifier` is the email/phone source and verification before normal login is approved; exact status/normalization/recovery rules remain open. Apply the [final foundation specification](../final-review/foundation-schema-final-specification.md) where this older Phase 4.2 proposal differs, including DB-generated UUIDv7 direction and `TIMESTAMPTZ(3)`.

## Entity: `User` → `users`

**Purpose / owner:** Stable authentication principal owned by Identity and Access. A person can participate as a customer and staff member through separate future profiles and multiple role assignments. A visitor who is not authenticated is not a row.

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Stable identity key. |
| `account_status` | `accountStatus` | `text` | NOT NULL; no unapproved default | Candidate values: `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED`; closed set enforced by check or a reviewed lookup strategy. Contact verification remains separately represented. |
| `preferred_language` | `preferredLanguage` | `varchar(2)` | NOT NULL; supplied at creation | `en` or `ar`, check constrained; no default is selected here. |
| `authorization_version` | `authorizationVersion` | `integer` | NOT NULL DEFAULT 1; CHECK > 0 | Invalidation counter for cached/effective authorization. Changes to a user's assignments or any granted role's permissions must bump affected users in the same transaction. |
| `last_successful_login_at` | `lastSuccessfulLoginAt` | `timestamptz` | NULL | Latest successful authentication instant; do not update on failures. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; database default | Creation instant, stored/handled as UTC. |
| `updated_at` | `updatedAt` | `timestamptz(3)` | NOT NULL; database default and trigger | Last mutable account change; no concurrent Prisma `@updatedAt`. |

**Primary/foreign keys:** `id` primary key. No profile, branch, or role foreign key is stored on this row. The proposed `customer_profiles.user_id` and `employee_profiles.user_id` in [Phase 4.3](../customers-employees-branches/README.md) each reference it with an explicit FK.

**Constraints and indexes:** check `account_status` candidate values; check `preferred_language IN ('en','ar')`; check `authorization_version > 0`. Candidate indexes: `id` PK; `(account_status, created_at)` only if measured support/admin listing requires it. Do not index last-login without an actual operational query.

**Lifecycle/security:** status transitions are recorded in `SecurityEvent` or the future central audit contract; `ANONYMIZED` preserves the principal key while identity/profile attributes are handled under approved retention. No automatic cascade deletes. Account suspension/deactivation must revoke active sessions and refresh-token chains transactionally. **Sensitivity:** internal personal identifier, account state. **Trace:** FR-ID-004..007, FR-CUS-001, NFR-SEC-001/004, OQ-ID-001/004/006/007, OQ-DATA-001.

## Entity: `UserIdentifier` → `user_identifiers`

**Purpose / owner:** One email or phone value associated with a principal. A separate row preserves the exact target of verification and allows safe contact changes without an old token verifying a new address.

| Database column | Prisma field | Type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Identifier-row identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → `users.id` | Principal that owns the identifier. |
| `identifier_kind` | `identifierKind` | `text` | NOT NULL | `EMAIL` or `PHONE`; check constrained. |
| `canonical_value` | `canonicalValue` | `text` | NOT NULL | Normalized lookup value: case-insensitive canonical email or E.164 phone. Sensitive; never logged. |
| `display_value` | `displayValue` | `text` | NULL | User-facing formatted value, if needed; can be minimized or omitted. |
| `login_enabled` | `loginEnabled` | `boolean` | NOT NULL DEFAULT false | Whether this identifier can be used as a login lookup key. Enable only under an approved uniqueness/verification policy. |
| `is_primary` | `isPrimary` | `boolean` | NOT NULL DEFAULT false | Preferred contact for its kind; does not itself imply verification or login. |
| `verification_state` | `verificationState` | `text` | NOT NULL | Candidate `UNVERIFIED`, `VERIFIED`, `REJECTED`; check constrained. |
| `verified_at` | `verifiedAt` | `timestamptz` | NULL | Verification instant. |
| `identifier_revision` | `identifierRevision` | `integer` | NOT NULL DEFAULT 1; CHECK > 0 | Increments only if a value is changed in-place; preferred change flow creates a new row so issued proof stays tied to one immutable target. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; DB default | Creation instant. |
| `retired_at` | `retiredAt` | `timestamptz` | NULL | Retired/changed contact; keeps historical references and releases login uniqueness only after an approved transition. |

**Keys/actions:** PK `id`; FK `user_id → users.id ON DELETE RESTRICT`. Verification/recovery rows reference the exact identifier row with `ON DELETE RESTRICT`. No cascading deletion of evidence.

**Normalization:** Email comparison is case-insensitive through an application-owned canonicalization function persisted in `canonical_value`; retain original casing only if display needs it. This avoids relying on an unselected PostgreSQL collation or `citext` extension. Phone canonical form is E.164 (`+` and country code), validated before persistence. Do not infer country from branch or browser locale.

**Uniqueness:** Candidate custom partial unique index on `(identifier_kind, canonical_value) WHERE login_enabled = true AND retired_at IS NULL`. This prevents ambiguous active logins and reserves an unverified pending email from being claimed twice. Contact-only phone rows can be shared if OQ-ID-002 permits; a phone enabled for login cannot be ambiguous. Candidate partial unique index on `(user_id, identifier_kind) WHERE is_primary = true AND retired_at IS NULL`, allowing one primary email and one primary phone per user. Partial-index syntax may require custom migration SQL. A normal unique constraint with nullable columns is not a substitute.

**Checks/indexes/lifecycle:** check kind, verification state, positive revision, E.164 pattern for PHONE, and `verified_at IS NOT NULL` when state is `VERIFIED`. Candidate lookup indexes: `(user_id, identifier_kind, retired_at)` and the partial unique login key above. To change an email/phone, insert a new identifier in pending state, issue proof bound to its `id`, verify it, then retire the old row per policy. On email change, the old verified email can remain a login until the new one verifies; the exact transition and notification policy needs review.

**Sensitivity/trace:** PII and login identifier. Encrypt backups/storage, tightly limit selection, never place values in logs/security event metadata. FR-ID-001..003/006/007; OQ-ID-001/002/005/008/009; OQ-DATA-001.

## Alternatives and exception handling

Keeping one nullable email and phone column directly on `users` is simpler and avoids a join. Separate rows are preferred because the design must bind verification proofs to an exact contact revision, preserve contact-change history, and leave phone-login uniqueness open without storing multiple role/contact variants on the principal. If implementation later confirms one immutable email and phone per account, the owner may simplify before the first migration.

If policy permits a shared phone, only an explicitly login-enabled phone remains unique; shared contact-only phones do not. If phone login is approved, resolve which account an E.164 number identifies before enabling it. Never loosen login uniqueness and leave account lookup ambiguous.
