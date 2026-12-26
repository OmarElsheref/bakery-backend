# Foundation schema final specification

**Status:** Owner-approved recommendations FS-001–FS-018, with field-level implementation details below separated into approved, proposed, and unresolved items. Phase 5.6.4.1 reconfirmed the owner record and verified the live PostgreSQL 18.7 targets. This remains a documentation specification, not executable Prisma or SQL. Approval of the recommendations does not approve every candidate default or status value in earlier drafts.

**Approval record:** [foundation-schema-owner-approval.md](foundation-schema-owner-approval.md)  
**Open details:** [foundation-schema-remaining-decisions.md](foundation-schema-remaining-decisions.md)  
**Proposal history:** [foundation-schema-approval-package.md](foundation-schema-approval-package.md)

## 1. Approved scope and interpretation

Exactly eight models are in the initial foundation scope: `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, and `Branch`. The initial migration must not add profiles, sessions, verification/recovery token records, consent records, employee branch membership, audit records, business entities, or seed rows. All existing relationships among these eight models are listed below. No ninth model is required by the approved FK graph.

`UserIdentifier` owns account email/phone identifiers. `User` has no email, phone, or full name. Customer and employee names belong in a future profile design. Versioned legal-consent evidence is required before implementing registration but stays outside this migration. Identifier change/verification and lifecycle history must be preserved. Normal login requires an eligible verified identifier; exact recovery eligibility and transition policies remain open.

### Field-level status vocabulary

- **APPROVED** means the owner approved the listed design choice or model/field boundary in FS-001–FS-018.
- **APPROVED DIRECTION; DETAILS OPEN** means a requirement is approved but exact values, predicates, default, optionality, or algorithm need a separate decision.
- **PROPOSED** means a useful existing design recommendation that was not independently approved by the owner.
- **CONDITIONAL** means approved only after the stated platform/environment check.

## 2. Common physical conventions

| Area | Final direction | Status and implementation note |
|---|---|---|
| IDs | Prisma `String`, PostgreSQL native `uuid`, database default conceptually `uuidv7()`; preferred Prisma mapping is `@default(dbgenerated("uuidv7()")) @db.Uuid`. IDs are immutable. | **APPROVED, CONDITIONAL** on PostgreSQL 18 and installed Prisma compatibility verification. Never substitute UUIDv4 or a Prisma-only generator without new approval. |
| Time | Every instant is UTC `TIMESTAMPTZ(3)`; Prisma `DateTime` mapped to `@db.Timestamptz(3)`. | **APPROVED.** Creation values use a database default. `updated_at` is set by a database trigger; do not also use Prisma `@updatedAt`. Trigger function/clock semantics and names require implementation review. |
| Naming | Singular Prisma models, plural snake_case table names, snake_case DB columns; explicit mappings. | Existing convention; exact naming shown below. |
| Foreign keys | All foundation FKs use `ON DELETE RESTRICT` and `ON UPDATE RESTRICT`; identifier values and primary keys are immutable. | **APPROVED.** Application lifecycle changes preserve history. This does not set a personal-data retention period. |
| Status storage | Existing proposals use `text` plus named `CHECK` constraints. Keep that as the recommendation for review; do not choose native PostgreSQL ENUM or freeze candidate values yet. | **PROPOSED.** Representation/value decision is unresolved per field. |
| Defaults | Only UUID generation, DB creation time, and trigger-owned modification time are approved at the strategy level. | Any other default shown as a candidate below is **not owner-approved**. |

## 3. Eight-model field dictionary

In the “Keys / checks / index” column, `PK` and `FK` are explicit. Named constraint/index suggestions are non-executable identifiers, with their logical requirements in §6. `NULL` means optional. Unless stated, no default is specified or approved. Each row comes from the prior Phase 4.2 identity or Phase 4.3 branch field proposal and the Phase 5.6 approval package; its final-column statement identifies the FS approval where applicable and otherwise marks the field detail as proposed/open.

### User → `users`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK `pk_users` | Immutable principal ID; generation is conditionally approved (FS-007). |
| `accountStatus` → `account_status` | `String @db.Text` / `text` | Required; no default | Candidate named closed-set CHECK | Explicit account lifecycle and login eligibility; lifecycle principle approved (FS-005), exact values/transitions open. |
| `preferredLanguage` → `preferred_language` | `String @db.VarChar(2)` / `varchar(2)` | Required; no default approved | Candidate CHECK for supported values | UI/API language preference, not legal consent; exact supported set still needs owner approval. Existing `en`/`ar` is only a proposal. |
| `authorizationVersion` → `authorization_version` | `Int @db.Integer` / `integer` | Required; proposed default `1` | Positive-value CHECK | Cache/invalidation counter; counter and its default/update rules need confirmation. |
| `lastSuccessfulLoginAt` → `last_successful_login_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Optional query index only if measured | Latest successful login; never record failed-login timestamps here. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB creation-time default | — | Creation instant; DB default approved. |
| `updatedAt` → `updated_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; initial DB default plus DB trigger on update | — | Last account-row change; DB trigger owns updates (FS-008). |

### UserIdentifier → `user_identifiers`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Immutable identifier-row ID. |
| `userId` → `user_id` | `String @db.Uuid` / `uuid` | Required | FK → `users.id`; index by owner/kind | Owner principal. |
| `identifierKind` → `identifier_kind` | `String @db.Text` / `text` | Required | CHECK in `EMAIL`, `PHONE` | These two kind labels are explicitly approved (FS-003); CHECK uses a named constraint. |
| `canonicalValue` → `canonical_value` | `String @db.Text` / `text` | Required | Partial unique login index below | Authoritative lookup value; sensitive PII, never log. Email algorithm and provider alias behavior remain open; phone uses E.164. |
| `displayValue` → `display_value` | `String? @db.Text` / `text` | Optional in prior proposal; whether to retain is open | No index | Presentation copy only; minimize or omit to avoid duplicate PII. |
| `loginEnabled` → `login_enabled` | `Boolean` / `boolean` | Required; proposed default `false` | CHECK must ensure normal-login eligibility; partial unique | A verified, eligible identifier may be used for ordinary login; exact login/recovery transitions open. |
| `isPrimary` → `is_primary` | `Boolean` / `boolean` | Required; proposed default `false` | Partial unique per owner and kind | Primary contact marker does not itself establish verification or login eligibility. |
| `verificationState` → `verification_state` | `String @db.Text` / `text` | Required; no default | Candidate CHECK; consistency with `verifiedAt` | Verification state; candidates exist in §4 but remain unapproved. |
| `verifiedAt` → `verified_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | CHECK consistency with state | Evidence time for successful verification. |
| `identifierRevision` → `identifier_revision` | `Int @db.Integer` / `integer` | Required; proposed default `1` | Positive-value CHECK | Revision guard; preferred change flow inserts a new row. In-place mutation policy remains open. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB creation-time default | — | Creation instant. |
| `retiredAt` → `retired_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Used by active uniqueness predicates | Retirement preserves history; reuse/reassignment is unresolved. |

### UserCredential → `user_credentials`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Credential row identity. |
| `userId` → `user_id` | `String @db.Uuid` / `uuid` | Required | Unique FK → `users.id` | Optional one-to-one credential record; Argon2id is approved. |
| `passwordHash` → `password_hash` | `String @db.Text` / `text` | Required; no default | No index | Verifier only, never plaintext/reversible encryption, API output, or logs. |
| `hashFormatVersion` → `hash_format_version` | `Int @db.SmallInt` / `smallint` | Required; proposed default `1` | Positive-value CHECK | Hash-format interpretation/version, not algorithm parameters. |
| `credentialVersion` → `credential_version` | `Int @db.Integer` / `integer` | Required; proposed default `1` | Positive-value CHECK | Version for credential changes/invalidation. Exact bump semantics remain open. |
| `passwordChangedAt` → `password_changed_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; set on credential creation/change | — | Last successful set/change instant. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB creation-time default | — | Creation instant. |
| `updatedAt` → `updated_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default and trigger | — | DB-owned modification instant. |

Approved password length is 12–128 characters; do not truncate. The character-count rule, Argon2id memory/time/parallelism values, rehash policy and invalidation effects remain for authentication security work.

### Role → `roles`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Immutable role ID. |
| `roleCode` → `role_code` | `String @db.VarChar(80)` / `varchar(80)` | Required | Unique | Stable machine identifier; code grammar/catalogue unresolved. |
| `displayNameEn` → `display_name_en` | `String @db.VarChar(120)` / `varchar(120)` | Required | Nonblank candidate CHECK | Required English label. |
| `displayNameAr` → `display_name_ar` | `String @db.VarChar(120)` / `varchar(120)` | **Required** | Nonblank candidate CHECK | Required Arabic label, changed by FS-014. |
| `descriptionEn` → `description_en` | `String? @db.Text` / `text` | NULL | — | Optional explanation. |
| `descriptionAr` → `description_ar` | `String? @db.Text` / `text` | NULL | — | Optional explanation as in prior source; do not make every translation mandatory. |
| `isSystem` → `is_system` | `Boolean` / `boolean` | Required; proposed default `false` | — | Backend-controlled classification; actual seed/catalogue deferred. |
| `isProtected` → `is_protected` | `Boolean` / `boolean` | Required; proposed default `false` | — | Flag does not itself enforce security. |
| `roleStatus` → `role_status` | `String @db.Text` / `text` | Required; no default | Candidate CHECK | Lifecycle; candidate values in §4 unapproved. |
| `scopePolicy` → `scope_policy` | `String @db.Text` / `text` | Required; no default | Candidate CHECK | Scope compatibility; cross-table validation is application-owned. |
| `basedOnRoleId` → `based_on_role_id` | `String? @db.Uuid` / `uuid` | NULL | Self-FK; reject self-reference | Clone provenance only, not live inheritance. |
| `createdByUserId` → `created_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Creator actor. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default | — | Creation instant. |
| `updatedAt` → `updated_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default and trigger | — | DB-owned modification instant. |
| `archivedAt` → `archived_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Lifecycle consistency candidate | Preserve history; exact archival/actor consistency is open. |

### Permission → `permissions`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Immutable capability ID. |
| `permissionCode` → `permission_code` | `String @db.VarChar(160)` / `varchar(160)` | Required | Unique | Stable capability code; catalogue and grammar unresolved. |
| `resourceCode` → `resource_code` | `String @db.VarChar(80)` / `varchar(80)` | Required | Candidate nonblank/format CHECK | Resource segment. |
| `actionCode` → `action_code` | `String @db.VarChar(80)` / `varchar(80)` | Required | Candidate nonblank/format CHECK | Action segment. |
| `groupCode` → `group_code` | `String @db.VarChar(80)` / `varchar(80)` | Required | Candidate nonblank/format CHECK | Backend-owned grouping. |
| `descriptionEn` → `description_en` | `String @db.Text` / `text` | Required | Candidate nonblank CHECK | Required English explanation. |
| `descriptionAr` → `description_ar` | `String @db.Text` / `text` | **Required** | Candidate nonblank CHECK | Required Arabic explanation, changed by FS-014. |
| `permissionStatus` → `permission_status` | `String @db.Text` / `text` | Required; no default | Candidate CHECK | Catalogue lifecycle; values unapproved. |
| `isProtected` → `is_protected` | `Boolean` / `boolean` | Required; proposed default `true` | — | Protected definition; seed/catalogue is deferred. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default | — | Creation instant. |
| `deprecatedAt` → `deprecated_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Candidate lifecycle consistency | Deprecation/history time. |

### RolePermission → `role_permissions`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Grant history row. |
| `roleId` → `role_id` | `String @db.Uuid` / `uuid` | Required | FK → `roles.id` | Granted role. |
| `permissionId` → `permission_id` | `String @db.Uuid` / `uuid` | Required | FK → `permissions.id` | Capability. |
| `grantStatus` → `grant_status` | `String @db.Text` / `text` | Required; no default | Candidate CHECK; active partial unique | Grant/revoke lifecycle. Values and transition rules open. |
| `grantedAt` → `granted_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default | — | Grant event instant. |
| `grantedByUserId` → `granted_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Actor; null/system provisioning rule unresolved. |
| `approvedByUserId` → `approved_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Independent approver when required; sensitive-action set unresolved. |
| `approvedAt` → `approved_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Actor/time pairing unresolved | Approval instant. |
| `revokedAt` → `revoked_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Candidate state/time consistency | Revocation instant. |
| `reasonCode` → `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | NULL | — | Reason code, requiredness/allowlist unresolved. |

Regrant inserts a new row; retain revoked history. At most one active grant for a role/permission pair. The exact active-state literal and approval consistency remain open.

### UserRoleAssignment → `user_role_assignments`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Assignment history row. |
| `userId` → `user_id` | `String @db.Uuid` / `uuid` | Required | FK → `users.id` | Assignee. |
| `roleId` → `role_id` | `String @db.Uuid` / `uuid` | Required | FK → `roles.id` | Assigned role. |
| `scopeType` → `scope_type` | `String @db.Text` / `text` | Required; no default | CHECK `BUSINESS` or `BRANCH` | Both scope values and model are approved. |
| `branchId` → `branch_id` | `String? @db.Uuid` / `uuid` | NULL iff BUSINESS; required iff BRANCH | FK → `branches.id`; row CHECK | Branch scope. |
| `assignmentStatus` → `assignment_status` | `String @db.Text` / `text` | Required; no default | Candidate CHECK; two partial uniques | Lifecycle value set/predicate unresolved. |
| `effectiveAt` → `effective_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Date-order CHECK with expiry | Effective instant; exact requiredness by state open. |
| `expiresAt` → `expires_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | If both dates exist, expiry > effective | Scheduled end; no time-dependent index predicate. |
| `assignedByUserId` → `assigned_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id`; direct self-grant CHECK | Assigning actor; null provisioning rule unresolved. |
| `approvedByUserId` → `approved_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Approver, if policy requires; consistency rules open. |
| `approvedAt` → `approved_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Pairing with approver unresolved | Approval instant. |
| `revokedByUserId` → `revoked_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Revocation actor. |
| `revokedAt` → `revoked_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Candidate state/time consistency | Revocation instant. |
| `reasonCode` → `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | NULL | — | Bounded reason; requirement/allowlist unresolved. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default | — | Request/grant row creation instant. |

Direct self-escalation is prohibited. Indirect escalation checks and protection of the last eligible Super Admin require future application transactions. Active BUSINESS uniqueness is `(user_id, role_id)`; active BRANCH uniqueness is `(user_id, role_id, branch_id)`. Their state predicate awaits approval.

### Branch → `branches`

| Prisma field → column | Prisma / PostgreSQL type | Requiredness / default | Keys / checks / index | Meaning, security and approval |
|---|---|---|---|---|
| `id` → `id` | `String @db.Uuid` / `uuid` | Required; DB UUIDv7 | PK | Immutable branch key. |
| `branchCode` → `branch_code` | `String @db.VarChar(32)` / `varchar(32)` | Required | Unique; nonblank/normalization CHECK | Stable code; exact normalization/reuse policy needs detail. |
| `nameEn` → `name_en` | `String @db.VarChar(140)` / `varchar(140)` | Required | Candidate nonblank CHECK | English branch name. |
| `nameAr` → `name_ar` | `String @db.VarChar(140)` / `varchar(140)` | **Required** | Candidate nonblank CHECK | Arabic branch name; changed by FS-014. |
| `descriptionEn` → `description_en` | `String? @db.Text` / `text` | NULL | — | Optional English description. |
| `descriptionAr` → `description_ar` | `String? @db.Text` / `text` | NULL | — | Optional Arabic description. |
| `contactEmail` → `contact_email` | `String? @db.VarChar(254)` / `varchar(254)` | NULL | — | Public branch contact, not account login. |
| `contactPhone` → `contact_phone` | `String? @db.VarChar(16)` / `varchar(16)` | NULL | E.164 candidate check | Public operational phone. |
| `countryCode` → `country_code` | `String @db.Char(2)` / `char(2)` | Required; no default | ISO alpha-2 shape CHECK | Country; no Egypt-only default. |
| `administrativeArea` → `administrative_area` | `String? @db.VarChar(120)` / `varchar(120)` | NULL | — | Governorate/province/state. |
| `city` → `city` | `String @db.VarChar(120)` / `varchar(120)` | Required | Candidate nonblank CHECK | City/locality. |
| `district` → `district` | `String? @db.VarChar(120)` / `varchar(120)` | NULL | — | District/neighborhood. |
| `addressLine1` → `address_line_1` | `String @db.VarChar(240)` / `varchar(240)` | Required | Candidate nonblank CHECK | Primary address. |
| `addressLine2` → `address_line_2` | `String? @db.VarChar(240)` / `varchar(240)` | NULL | — | Additional address. |
| `latitude` → `latitude` | `Decimal? @db.Decimal(9,6)` / `numeric(9,6)` | NULL | Paired coordinate/range CHECK | Must exist with longitude or both are NULL. |
| `longitude` → `longitude` | `Decimal? @db.Decimal(9,6)` / `numeric(9,6)` | NULL | Paired coordinate/range CHECK | Must exist with latitude or both are NULL. |
| `timeZone` → `time_zone` | `String @db.VarChar(64)` / `varchar(64)` | Required; no default | IANA validity checked against deployed tz database | Required IANA zone; `Africa/Cairo` is illustrative only. |
| `branchStatus` → `branch_status` | `String @db.Text` / `text` | Required; no default | Candidate CHECK | Explicit lifecycle, not calculated open/closed; values/transitions open. |
| `createdAt` → `created_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default | — | DB-generated creation time (FS-008). |
| `updatedAt` → `updated_at` | `DateTime @db.Timestamptz(3)` / `timestamptz(3)` | Required; DB default and trigger | — | DB-managed modification time (FS-008). |
| `archivedAt` → `archived_at` | `DateTime? @db.Timestamptz(3)` / `timestamptz(3)` | NULL | Archive consistency candidate | Preserve branch history; exact state/actor pairing open. |
| `archivedByUserId` → `archived_by_user_id` | `String? @db.Uuid` / `uuid` | NULL | FK → `users.id` | Archive actor. |

## 4. Proposed enum/status table (not owner-approved values)

The owner approved the lifecycle and scope concepts in FS-003–FS-015, but did not approve these candidate vocabularies, transition matrices, terminal states, or PostgreSQL representation. The table preserves only values already present in the repository proposals; blank means the source did not define a value. **No transition in these rows should be implemented as approved policy.**

| Field | Existing exact candidates | Meaning / login or authorization effect | Initial eligibility / transitions / terminal state | Representation recommendation |
|---|---|---|---|---|
| `User.accountStatus` | `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED` | Principal lifecycle; normal authentication must also satisfy verification policy. | No approved initial state or transition graph; terminality of DEACTIVATED/ANONYMIZED unresolved. | `text` + named CHECK recommended; values open. |
| `UserIdentifier.identifierKind` | `EMAIL`, `PHONE` | Determines normalization and verification channel. | Exact two values approved; no transition applies. | `text` + named CHECK recommended; labels approved. |
| `UserIdentifier.verificationState` | `UNVERIFIED`, `VERIFIED`, `REJECTED` | Verified state required for normal email/phone login. | Initial state and re-verification/rejection/retirement transitions open; no terminal state approved. | `text` + named CHECK recommended; candidate values open. |
| `Role.roleStatus` | `ACTIVE`, `ARCHIVED` | Only lifecycle-active roles can be newly/effectively assigned, subject to final policy. | Transition and reactivation policy open; ARCHIVED terminality not approved. | `text` + named CHECK recommended. |
| `Role.scopePolicy` | `BUSINESS_ONLY`, `BRANCH_ONLY`, `BUSINESS_OR_BRANCH` | Allowed scope class for role assignments. | No default or role catalogue approved; not a lifecycle. | `text` + named CHECK recommended. |
| `Permission.permissionStatus` | `ACTIVE`, `DEPRECATED` | Deprecated permission must not grant new/effective access. | Transition and existing-grant behavior need approval; no reactivation policy. | `text` + named CHECK recommended. |
| `RolePermission.grantStatus` | `ACTIVE`, `REVOKED` | Current grant vs preserved history. | Regrant must be a new row; active uniqueness approved; exact transition/time pairing open. | `text` + named CHECK recommended. |
| `UserRoleAssignment.scopeType` | `BUSINESS`, `BRANCH` | Determines nullability and branch relation. | Exact values and shape rule approved; not lifecycle. | `text` + named CHECK recommended. |
| `UserRoleAssignment.assignmentStatus` | `PENDING_APPROVAL`, `ACTIVE`, `REVOKED`, `EXPIRED`, `DENIED` | Grant eligibility and history. | No approved starting state, allowed transitions, active predicate, or terminal-state treatment. | `text` + named CHECK recommended. |
| `Branch.branchStatus` | `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, `ARCHIVED` | Lifecycle/restriction, distinct from calculated schedule openness. | No approved starting state, transition graph, or terminal state. | `text` + named CHECK recommended. |
| `User.preferredLanguage` | Prior proposal: `en`, `ar` | Interface language preference only. | Exact supported values and creation default/requirement remain to confirm. | `varchar(2)` + named CHECK recommended. |

### Candidate status values and transitions for owner review

The following interpretation is a **recommendation** assembled from existing phase documents. The owner approved lifecycle principles and login gates, not these literals, transition edges, initial values, terminality, or the exact timestamp/check matrix. It is shown so the remaining choices are concrete. “Suggested” entries need owner approval before code or DDL depends on them.

| Field | Exact candidate value | Proposed meaning and initial eligibility | Suggested transitions / terminal status | Authentication or authorization effect | Timestamp / constraint implication |
|---|---|---|---|---|---|
| `User.accountStatus` | `PENDING_ACTIVATION` | Candidate registration state; not ordinarily eligible for login. | Suggested → `ACTIVE` after activation conditions; → `DEACTIVATED` on cancellation. | Deny normal login. | Account creation time exists; state-change evidence needs future audit mechanism. |
| `User.accountStatus` | `ACTIVE` | Candidate enabled principal state. | Suggested → `SUSPENDED`, `DEACTIVATED`, or `ANONYMIZED`. | Still require a verified, login-enabled identifier. | Keep `lastSuccessfulLoginAt` separate; transition timestamp/history not a field in the eight-model set. |
| `User.accountStatus` | `SUSPENDED` | Candidate temporary restriction. | Suggested → `ACTIVE` after authorized reinstatement or → `DEACTIVATED`. | Deny normal login; future session invalidation policy must be defined. | Record transition through future approved audit path; no state-history table in scope. |
| `User.accountStatus` | `DEACTIVATED` | Candidate voluntary/admin closure. | Recommend terminal, but reactivation is explicitly unresolved. | Deny normal login. | Preserve row and FK history; retention/redaction still needs privacy policy. |
| `User.accountStatus` | `ANONYMIZED` | Candidate privacy lifecycle state. | Recommend terminal. | Deny login and prevent identity recovery. | Does not itself anonymize fields; legal erasure workflow and proof are open. |
| `UserIdentifier.verificationState` | `UNVERIFIED` | Candidate initial state for a new email/phone identifier. | Suggested → `VERIFIED` on successful exact-target proof or → `REJECTED`; value change should use a new row unless approved otherwise. | Not eligible for normal login. | `verifiedAt` should be NULL in this state; exact state/time CHECK remains open. |
| `UserIdentifier.verificationState` | `VERIFIED` | Candidate state after valid proof for this identifier row/revision. | Suggested stays until identifier is retired; exact re-verification path open. | May be eligible for normal login only if login is enabled and User status permits. | `verifiedAt` required; only a verified login key participates in active login uniqueness. |
| `UserIdentifier.verificationState` | `REJECTED` | Candidate proof failure or disallowed target. | Terminality/retry policy open; safer recommendation is a new proof attempt or replacement row. | Not eligible for normal login or recovery. | Candidate CHECK requires no verified timestamp; confirm before DDL. |
| `Role.roleStatus` | `ACTIVE` | Candidate usable role definition. | Suggested → `ARCHIVED`. | Can be assigned/effective only when all grant conditions pass. | Current field has no status-change timestamp; audit mechanism open. |
| `Role.roleStatus` | `ARCHIVED` | Candidate retired role retained for history. | Recommend terminal; any reactivation requires explicit approval. | No new assignment; treatment of existing grants needs decision. | Candidate consistency with `archivedAt`; no archive actor field currently proposed. |
| `Role.scopePolicy` | `BUSINESS_ONLY` | Candidate role scope restricted to whole business. | Not a lifecycle value; no role default or catalogue approved. | Reject branch-scoped assignment in the authorization transaction. | CHECK membership candidate; cross-table role/assignment compatibility is application logic. |
| `Role.scopePolicy` | `BRANCH_ONLY` | Candidate role scope restricted to one branch. | Not a lifecycle value. | Reject business-wide assignment. | Same as above. |
| `Role.scopePolicy` | `BUSINESS_OR_BRANCH` | Candidate role permits either scope. | Not a lifecycle value. | Evaluate each assignment's scope independently. | Same as above. |
| `Permission.permissionStatus` | `ACTIVE` | Candidate available catalogue capability. | Suggested → `DEPRECATED`. | May contribute only through effective role grants. | `createdAt`; no status-change timestamp. |
| `Permission.permissionStatus` | `DEPRECATED` | Candidate retired capability definition. | Recommend terminal absent approved reactivation. | Must not be newly granted; whether existing active grants stop immediately needs decision. | Candidate consistency with `deprecatedAt`; check depends on approved semantics. |
| `RolePermission.grantStatus` | `ACTIVE` | Candidate current role-to-capability grant. | Suggested → `REVOKED`; later grant uses a new row. | Effective only if role, permission, user and assignment policy all pass. | `grantedAt` required; active partial unique pair uses the final approved literal. |
| `RolePermission.grantStatus` | `REVOKED` | Candidate preserved historical grant. | Terminal; regrant is a new row. | No longer effective. | Candidate requires `revokedAt`; actor/time pairing unresolved. |
| `UserRoleAssignment.scopeType` | `BUSINESS` | Approved scope; branch ID must be NULL. | Not a lifecycle value. | Whole-business scope subject to role policy and grant authority. | Row CHECK enforces exact null shape. |
| `UserRoleAssignment.scopeType` | `BRANCH` | Approved scope; branch ID must reference Branch. | Not a lifecycle value. | Branch scope also requires future employee membership/eligibility transaction. | Row CHECK/FK; role policy and membership are cross-entity application checks. |
| `UserRoleAssignment.assignmentStatus` | `PENDING_APPROVAL` | Candidate request awaiting approval. | Suggested → `ACTIVE` when approved or → `DENIED`. | Not effective. | `approvedAt`/approver rules need decision. |
| `UserRoleAssignment.assignmentStatus` | `ACTIVE` | Candidate current effective assignment. | Suggested → `REVOKED` or `EXPIRED`; expiry should become an explicit state transition. | Effective only while dates/account/role/permission/scope checks pass. | Candidate partial unique predicate; no `now()` expression. Effective/approval timestamp rule open. |
| `UserRoleAssignment.assignmentStatus` | `REVOKED` | Candidate manually ended assignment. | Terminal; regrant uses new row. | Not effective. | Candidate `revokedAt` requirement; actor pairing open. |
| `UserRoleAssignment.assignmentStatus` | `EXPIRED` | Candidate scheduled assignment end. | Terminal; new assignment required. | Not effective. | Candidate `expiresAt` required and persisted transition; exact worker/transaction policy open. |
| `UserRoleAssignment.assignmentStatus` | `DENIED` | Candidate rejected request. | Terminal. | Not effective. | Approval/rejection actor and timestamp shape open. |
| `Branch.branchStatus` | `ACTIVE` | Candidate operational lifecycle state. | Suggested → `TEMPORARILY_CLOSED`, `INACTIVE`, or `ARCHIVED`. | Eligible for ordinary branch evaluation, not necessarily open now. | No opening-hours derivation is stored in this status. |
| `Branch.branchStatus` | `TEMPORARILY_CLOSED` | Candidate temporary restriction. | Suggested → `ACTIVE`, `INACTIVE`, or `ARCHIVED`. | Ordinary work may be blocked; exact operational effect needs approval. | Transition evidence should use future audit mechanism; no status-history model in scope. |
| `Branch.branchStatus` | `INACTIVE` | Candidate non-operational branch. | Suggested → `ACTIVE` or `ARCHIVED`. | Deny ordinary branch operations, subject to approved exceptions. | No dedicated state timestamp; actor/reason/history mechanism open. |
| `Branch.branchStatus` | `ARCHIVED` | Candidate archived location. | Recommend terminal. | Deny new operational use; existing historical references remain. | Candidate consistency with `archivedAt` and `archivedByUserId`; exact CHECK open. |
| `User.preferredLanguage` | `en` | Existing candidate English interface language. | Not a lifecycle value. | No authorization effect. | Candidate CHECK; default/allowed set needs approval. |
| `User.preferredLanguage` | `ar` | Existing candidate Arabic interface language. | Not a lifecycle value. | No authorization effect. | Same as above. |

### Representation recommendation

For these fields, prefer `text` plus named CHECK constraints over PostgreSQL ENUM for the first migration, because lifecycle vocabularies will need reviewed extensions and custom SQL is already part of FS-017. This representation is still a recommendation for owner confirmation. Keep `EMAIL`/`PHONE` and `BUSINESS`/`BRANCH` as approved stored labels, but confirm all other value sets before DDL. Required verification includes positive/negative tests for every allowed literal, an unknown literal, each proposed transition, and each related timestamp pairing.

No initial seeds are authorized. FS-010 explicitly defers role, permission, admin, branch, user, and all other seed rows.

## 5. Relationship registry and ERD

| Parent | Child | Cardinality / FK | Referential actions | Scope / invariant |
|---|---|---|---|---|
| User | UserIdentifier | 1 to 0..many; `user_identifiers.user_id` | RESTRICT / RESTRICT | Identifier history stays with principal. |
| User | UserCredential | 1 to 0..1; unique `user_credentials.user_id` | RESTRICT / RESTRICT | Credential optional, one per user. |
| Role | Role | 0..1 parent to many clones; `roles.based_on_role_id` | RESTRICT / RESTRICT | Provenance only; not inherited authorization. |
| User | Role | 0..many creator refs; `roles.created_by_user_id` | RESTRICT / RESTRICT | Optional actor. |
| Role | RolePermission | 1 to many; `role_permissions.role_id` | RESTRICT / RESTRICT | Grant history. |
| Permission | RolePermission | 1 to many; `role_permissions.permission_id` | RESTRICT / RESTRICT | Grant history. |
| User | RolePermission | 0..many actor/approver refs (`granted_by_user_id`, `approved_by_user_id`) | RESTRICT / RESTRICT | Separate actor references; independent approval policy open. |
| User | UserRoleAssignment | 1 to many assignee; `user_role_assignments.user_id` | RESTRICT / RESTRICT | Historical assignments. |
| Role | UserRoleAssignment | 1 to many; `user_role_assignments.role_id` | RESTRICT / RESTRICT | Business/branch scope compatibility checked in application transaction. |
| Branch | UserRoleAssignment | 0..1 branch to many assignments; `user_role_assignments.branch_id` | RESTRICT / RESTRICT | Required exactly for BRANCH scope. |
| User | UserRoleAssignment | 0..many actor/approver/revoker refs | RESTRICT / RESTRICT | No actor FK may cascade history. |
| User | Branch | 0..many archive actors; `branches.archived_by_user_id` | RESTRICT / RESTRICT | Optional archive actor. |

```mermaid
erDiagram
  User ||--o{ UserIdentifier : owns
  User ||--o| UserCredential : may_have
  User o|--o{ Role : creates
  Role o|--o{ Role : clone_provenance
  Role ||--o{ RolePermission : receives
  Permission ||--o{ RolePermission : granted_through
  User o|--o{ RolePermission : grant_or_approval_actor
  User ||--o{ UserRoleAssignment : receives
  Role ||--o{ UserRoleAssignment : assigned_as
  Branch o|--o{ UserRoleAssignment : scopes
  User o|--o{ UserRoleAssignment : acts_on
  User o|--o{ Branch : archives
```

## 6. Constraint and index registry

All names below are proposed stable object names. PostgreSQL `CHECK`, partial unique indexes, and trigger requirements that Prisma cannot represent reliably require reviewed custom SQL. Phase 5.6.4.1 verified the live PostgreSQL 18.7 catalog and Prisma 7.10.1 installation, but no foundation model or generated migration SQL exists to review. Exact generated DDL and catalog state must be checked in a later, separately authorized implementation step. Constraints cannot enforce cross-table permission authority or employee membership.

| Suggested name | Table / kind | Exact logical rule | Rationale and source | Prisma / SQL | Required verification |
|---|---|---|---|---|---|
| `pk_<table>` | All / PK | `id` unique and non-null | Stable identity; FS-007/017 | Prisma PK; verify native UUID | Insert/read through Prisma and direct SQL. |
| `fk_*` | All / FK | Each listed relation references the named parent; `ON DELETE RESTRICT ON UPDATE RESTRICT` | Preserve evidence; FS-016 | Prisma relation plus migration/catalog check | Parent delete/update rejected while child exists. |
| `ck_users_account_status` | users / CHECK | `account_status` in the owner-approved final set; existing candidates appear in §4 but are not yet approved | Controlled lifecycle; FS-005 | Custom SQL; exact set must be approved | Every approved value passes; unknown value rejected; transitions tested at app layer. |
| `ck_users_preferred_language` | users / CHECK | Candidate `preferred_language IN ('en','ar')` | Valid interface locale; FS-017 plus RD-002 | Custom SQL; candidate set not approved | Each accepted locale passes; unsupported value rejected. |
| `ck_user_identifiers_verification_state` | identifiers / CHECK | Candidate `verification_state IN ('UNVERIFIED','VERIFIED','REJECTED')` | Verification model; FS-004 | Custom SQL; final literals pending | Every approved value and unknown value tested. |
| `uq_user_credentials_user` | credentials / unique | `user_id` unique | Optional one-to-one; FS-006 | Prisma `@unique` candidate | Second credential for same user rejected. |
| `ck_roles_status` | roles / CHECK | Candidate `role_status IN ('ACTIVE','ARCHIVED')` | Retained role lifecycle; FS-009 | Custom SQL; values pending | Allowed/unknown literals tested; state-time rule tested when approved. |
| `ck_roles_scope_policy` | roles / CHECK | Candidate `scope_policy IN ('BUSINESS_ONLY','BRANCH_ONLY','BUSINESS_OR_BRANCH')` | Role scope; FS-012 | Custom SQL; value set pending | Each scope policy passes; incompatible assignment blocked by app transaction. |
| `uq_roles_role_code` | roles / unique | unique `role_code` | Stable code; FS-017 | Prisma unique | Duplicate rejected. |
| `ck_roles_localized_label_nonblank` | roles / CHECK | `length(btrim(display_name_en)) > 0 AND length(btrim(display_name_ar)) > 0`; exact Unicode whitespace treatment needs confirmation | Required bilingual labels; FS-014/017 | Custom SQL/named CHECK | Empty and whitespace-only values rejected in both columns. |
| `uq_permissions_permission_code` | permissions / unique | unique `permission_code` | Stable code; FS-017 | Prisma unique | Duplicate rejected. |
| `ck_permissions_status` | permissions / CHECK | Candidate `permission_status IN ('ACTIVE','DEPRECATED')` | Capability lifecycle; FS-009 | Custom SQL; values pending | Allowed/unknown literals tested; deprecation impact tested at app layer. |
| `ck_permissions_descriptions_nonblank` | permissions / CHECK | `length(btrim(description_en)) > 0 AND length(btrim(description_ar)) > 0`; exact Unicode whitespace treatment needs confirmation | Required bilingual capability descriptions; FS-014/017 | Custom SQL/named CHECK | Empty/whitespace-only values rejected in both fields. |
| `ck_role_permissions_status` | role_permissions / CHECK | Candidate `grant_status IN ('ACTIVE','REVOKED')` | Grant history; FS-011 | Custom SQL; values pending | Allowed/unknown literals tested. |
| `uq_branches_branch_code` | branches / unique | unique `branch_code` | Branch identity; FS-014/017 | Prisma unique | Duplicate rejected. |
| `ck_branch_status` | branches / CHECK | Candidate `branch_status IN ('ACTIVE','TEMPORARILY_CLOSED','INACTIVE','ARCHIVED')` | Branch lifecycle; FS-015 | Custom SQL; values pending | Allowed/unknown literals tested; transitions verified separately. |
| `ck_branch_required_text_nonblank` | branches / CHECK | `length(btrim(branch_code)) > 0`, `length(btrim(name_en)) > 0`, `length(btrim(name_ar)) > 0`, `length(btrim(city)) > 0`, and `length(btrim(address_line_1)) > 0`; exact Unicode trim semantics need decision | Required identifying/address text; FS-014/017 | Custom SQL/named CHECK | Empty and whitespace-only values rejected. |
| `ck_branch_time_zone_shape` | branches / CHECK or reviewed validation | `time_zone` is a valid IANA zone known to deployed timezone data | Required explicit zone; FS-015 | Static CHECK not recommended; decide app/DB validation mechanism | Valid installed IANA zone passes; unknown/alias behavior tested. |
| `uq_user_identifiers_active_login` | identifiers / partial unique | `(identifier_kind, canonical_value)` unique WHERE `login_enabled = true AND retired_at IS NULL`; only verified identifiers may be login-enabled | Avoid ambiguous normal-login lookup; FS-003/004 | Custom SQL preferred; exact Prisma preview not auto-enabled | Duplicate active identifier rejected under concurrent insert/update. |
| `uq_user_identifiers_active_primary` | identifiers / partial unique | `(user_id, identifier_kind)` unique WHERE `is_primary = true AND retired_at IS NULL` | One active primary per kind; FS-003 | Custom SQL preferred | Two active primaries for same kind rejected. |
| `ck_user_identifiers_kind` | identifiers / CHECK | `identifier_kind IN ('EMAIL','PHONE')` | Approved kinds; FS-003 | Custom SQL/named CHECK | Invalid kind rejected. |
| `ck_user_identifiers_verified_at` | identifiers / CHECK | `verification_state = 'VERIFIED'` iff verification timestamp is present, subject to final state semantics | Verification consistency; FS-004 | Custom SQL; candidate exactness needs final value decision | State/time matrix tested. |
| `ck_user_identifiers_login_verified` | identifiers / CHECK | `login_enabled = false OR (verification_state = 'VERIFIED' AND verified_at IS NOT NULL)` | Unverified identifier cannot be eligible for normal login; FS-004 | Custom SQL/named CHECK | Enabling login before verification rejected; verified/enabled passes. |
| `ck_user_identifiers_retired_ineligible` | identifiers / CHECK | `retired_at IS NULL OR login_enabled = false` | Retired row cannot remain a current login; preserve whether it historically was primary; FS-003 | Custom SQL/named CHECK | Retired+enabled rejected; retired row may retain historical `is_primary`. |
| `ck_user_identifiers_phone_e164` | identifiers / CHECK | When kind PHONE, canonical value matches chosen E.164 storage shape; email algorithm is not a DB regex | Phone canonical form; FS-003 | DB shape check plus app validator; regex exactness review | Valid/invalid E.164 edge cases. |
| `ck_positive_versions` | users/identifiers/credentials / CHECK | Each version/counter is `> 0` | Avoid unusable invalidation/version values; FS-006 and prior field spec | Custom SQL | Zero and negative rejected; positive accepted. |
| `ck_roles_not_self_based` | roles / CHECK | `based_on_role_id IS NULL OR based_on_role_id <> id` | Reject direct self provenance; existing proposal | Custom SQL | Self-reference rejected. Longer cycles are application/design review. |
| `uq_role_permissions_active_pair` | role_permissions / partial unique | `(role_id, permission_id)` unique WHERE approved active predicate; candidate predicate `grant_status = 'ACTIVE'` | Retain revoke history/regrant new row; FS-011 | Custom SQL preferred | Concurrent active duplicate rejected; revoked history retained. |
| `ck_user_role_assignments_status` | assignments / CHECK | Candidate `assignment_status IN ('PENDING_APPROVAL','ACTIVE','REVOKED','EXPIRED','DENIED')` | Assignment lifecycle; FS-013 | Custom SQL; literals/predicate pending | Each approved literal and unknown literal tested; transition tests at app layer. |
| `ck_user_role_assignments_scope_branch` | assignments / CHECK | `(scope_type='BUSINESS' AND branch_id IS NULL) OR (scope_type='BRANCH' AND branch_id IS NOT NULL)` | Approved scope shape; FS-012/013 | Custom SQL/named CHECK | Both valid combinations pass; mismatches fail. |
| `uq_user_role_assignments_active_business` | assignments / partial unique | `(user_id, role_id)` unique WHERE business scope and approved active predicate; candidate status is ACTIVE | Separate business active uniqueness; FS-013 | Custom SQL preferred | Duplicate concurrent active business assignment rejected. |
| `uq_user_role_assignments_active_branch` | assignments / partial unique | `(user_id, role_id, branch_id)` unique WHERE branch scope and approved active predicate; candidate status is ACTIVE | Separate branch active uniqueness; FS-013 | Custom SQL preferred | Duplicate concurrent active branch assignment rejected. |
| `ck_assignment_expiry_after_effective` | assignments / CHECK | `effective_at IS NULL OR expires_at IS NULL OR expires_at > effective_at` | Date order; FS-013 | Custom SQL/named CHECK | Equal/earlier expiry rejected. |
| `ck_assignment_not_direct_self_grant` | assignments / CHECK | `assigned_by_user_id IS NULL OR assigned_by_user_id <> user_id` | Direct self-escalation prevention; FS-013 | Custom SQL/named CHECK | Self-grant rejected; indirect grant test belongs to app layer. |
| `ix_user_identifiers_owner_kind_retired` | identifiers / standard | `(user_id, identifier_kind, retired_at)` for owner lookup/history | Identifier management and history lookup; FS-017 | Prisma index or SQL | EXPLAIN against representative lookup/history query. |
| `ck_branch_coordinates_pair_range` | branches / CHECK | Both coordinates NULL or both present; latitude `BETWEEN -90 AND 90`; longitude `BETWEEN -180 AND 180` | Coordinate integrity; FS-014 | Custom SQL/named CHECK | Missing pair/invalid range rejected. |
| `ck_branch_country_code` | branches / CHECK | Uppercase two-letter ISO alpha-2 value | Country shape; FS-014 | Custom SQL/named CHECK plus application catalog validation | Lowercase/wrong length rejected; supported code checked. |
| `ck_branches_contact_phone_e164` | branches / CHECK | `contact_phone IS NULL OR contact_phone matches approved E.164 storage shape` | Branch contact formatting; FS-014 and shared phone convention | Custom SQL plus application validation | NULL and valid E.164 pass; malformed phone rejected. |
| `ck_branch_archive_consistency` | branches / CHECK | Candidate relation among archived state/time/actor | Archive history; FS-015 | SQL after status decision | Matrix tested after owner sets exact archive rule. |
| `ix_role_permissions_role_status` | role_permissions / standard | `(role_id, grant_status)` when query plan justifies | Effective permission/history query; FS-017 | Prisma index or SQL | EXPLAIN against representative query. |
| `ix_role_permissions_permission_status` | role_permissions / standard | `(permission_id, grant_status)` when query plan justifies | Impact/deprecation lookup; FS-017 | Prisma index or SQL | EXPLAIN against representative query. |
| `ix_user_role_assignments_user_status_scope` | assignments / standard | `(user_id, assignment_status, scope_type)` | Resolve effective grants; FS-017 | Prisma index or SQL | EXPLAIN against representative query. |
| `ix_user_role_assignments_role_status` | assignments / standard | `(role_id, assignment_status)` | Role impact/revocation; FS-017 | Prisma index or SQL | EXPLAIN against representative query. |
| `ix_user_role_assignments_branch_status` | assignments / standard | `(branch_id, assignment_status)` | Branch-scoped admin lookup; FS-017 | Prisma index or SQL | EXPLAIN against representative query. |
| `ix_branches_status_city` | branches / standard, optional | `(branch_status, city)` only if measured directory/admin query needs it | Avoid speculative index; FS-017 | Prisma index or SQL | Add only with query evidence. |

**Cross-row/application invariants:** role scope policy must match assignment scope; assigned employee must have active membership in the target branch; grantor must be authorized; no indirect privilege escalation; sensitive permission changes need an independently defined approver policy; and the last eligible Super Admin must not be removed. These need future application transactions/locking and cannot be claimed as row CHECK enforcement. Expiration is handled by an explicit lifecycle transition, never a partial index expression using `now()`.

### Named primary and foreign keys

All listed FKs use `ON DELETE RESTRICT ON UPDATE RESTRICT`. The PK rows derive from FS-007/FS-017 to enforce stable immutable IDs; each FK row derives from FS-016 to preserve references/history. Prisma can represent ordinary PK/FK relations and referential actions. Phase 5.6.4.1 verified the live server/version and empty target catalogs, but exact generated SQL/catalog names remain unverified because there are no foundation models or migrations. Every negative constraint test below must be performed in an isolated database before any later migration acceptance.

| Name | Owning table / columns | References | Referential action | Required verification |
|---|---|---|---|---|
| `pk_users` | `users(id)` | — | PK | Duplicate/missing ID rejected; DB UUIDv7 default works through Prisma and direct SQL. |
| `pk_user_identifiers` | `user_identifiers(id)` | — | PK | Duplicate ID rejected. |
| `pk_user_credentials` | `user_credentials(id)` | — | PK | Duplicate ID rejected. |
| `pk_roles` | `roles(id)` | — | PK | Duplicate ID rejected. |
| `pk_permissions` | `permissions(id)` | — | PK | Duplicate ID rejected. |
| `pk_role_permissions` | `role_permissions(id)` | — | PK | Duplicate ID rejected. |
| `pk_user_role_assignments` | `user_role_assignments(id)` | — | PK | Duplicate ID rejected. |
| `pk_branches` | `branches(id)` | — | PK | Duplicate ID rejected. |
| `fk_user_identifiers_user` | `user_identifiers(user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown user rejected; referenced User cannot be deleted or ID-updated. |
| `fk_user_credentials_user` | `user_credentials(user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown user rejected; deletion/update restricted; separate unique test covers one-to-one. |
| `fk_roles_based_on_role` | `roles(based_on_role_id)` | `roles(id)` | RESTRICT / RESTRICT | Unknown source role rejected; source role cannot be deleted while referenced. |
| `fk_roles_created_by_user` | `roles(created_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown creator rejected; creator deletion restricted. |
| `fk_role_permissions_role` | `role_permissions(role_id)` | `roles(id)` | RESTRICT / RESTRICT | Unknown role rejected; referenced role deletion restricted. |
| `fk_role_permissions_permission` | `role_permissions(permission_id)` | `permissions(id)` | RESTRICT / RESTRICT | Unknown permission rejected; referenced permission deletion restricted. |
| `fk_role_permissions_granted_by_user` | `role_permissions(granted_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown actor rejected; historical actor cannot be deleted through this FK. |
| `fk_role_permissions_approved_by_user` | `role_permissions(approved_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown approver rejected; historical approver deletion restricted. |
| `fk_user_role_assignments_user` | `user_role_assignments(user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown assignee rejected; assignment prevents parent deletion. |
| `fk_user_role_assignments_role` | `user_role_assignments(role_id)` | `roles(id)` | RESTRICT / RESTRICT | Unknown role rejected; referenced role deletion restricted. |
| `fk_user_role_assignments_branch` | `user_role_assignments(branch_id)` | `branches(id)` | RESTRICT / RESTRICT | Unknown non-NULL branch rejected; branch deletion restricted. |
| `fk_user_role_assignments_assigned_by_user` | `user_role_assignments(assigned_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown actor rejected; history retained. |
| `fk_user_role_assignments_approved_by_user` | `user_role_assignments(approved_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown approver rejected; history retained. |
| `fk_user_role_assignments_revoked_by_user` | `user_role_assignments(revoked_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown revoker rejected; history retained. |
| `fk_branches_archived_by_user` | `branches(archived_by_user_id)` | `users(id)` | RESTRICT / RESTRICT | Unknown archive actor rejected; actor deletion restricted. |

## 7. Trigger/custom SQL design notes (not executable SQL)

1. PostgreSQL 18 database default for every ID uses native UUIDv7 so direct SQL and Prisma writers share behavior. Phase 5.6.4.1 verified `uuidv7()` and UUID version 7 on the live PostgreSQL 18.7 server. Verify the proposed Prisma `dbgenerated("uuidv7()")` mapping and generated DDL in a safe target before creating a migration.
2. `created_at` gets one database-owned creation-time default at `timestamptz(3)` precision.
3. Each model with `updated_at` gets an initial database default and a `BEFORE UPDATE` trigger that sets it from database time. Choose one reusable function or equivalent reviewed design; avoid Prisma `@updatedAt`. Define clock semantics, ownership, grants, schema qualification, and migration drift checks in implementation review.
4. Named CHECK constraints and named partial unique indexes are reviewed custom PostgreSQL SQL where required. Prisma v7 partial-index support is a preview route and must not be enabled automatically. Preserve custom objects through future migration reconciliation and verify `pg_constraint`/`pg_indexes` after replay. See [Prisma v7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes) and its [v7 database-features matrix](https://www.prisma.io/docs/orm/v7/reference/database-features).
5. Timezone IANA membership should be validated against the deployed PostgreSQL timezone database at write time or by an explicitly reviewed mechanism; a static arbitrary CHECK list is not specified.

PostgreSQL 18 documents the native [`uuidv7()` function](https://www.postgresql.org/docs/18/functions-uuid.html). Prisma v7 documents partial-index predicates behind the `partialIndexes` preview feature; its database-features matrix does not expose PostgreSQL CHECK creation in Prisma schema/migrations. These docs support the compatibility plan, not a claim that a live PostgreSQL 18 server or exact local Prisma DDL has already been verified.

## 8. Security, lifecycle and deferred requirements

- Normal email login requires email verification; normal phone login requires phone verification. Unverified identifiers are not eligible for normal login. Recovery requires an eligible verified recovery identifier. Sensitive identifier changes require verification. Exact proof records/services are out of scope.
- Password verifier only; Argon2id; 12–128 characters; no truncation. Benchmark cost parameters later and keep them self-describing for rehash. Credentials are never logged or returned.
- Account, branch, role, permission and assignment lifecycle are explicit and history-preserving. No destructive cascade. Exact state sets and transitions are open where stated.
- Dynamic RBAC is multi-assignment and branch-aware; Guest is not persisted; no tenant key or one-role field on User. No role/permission/admin seeds.
- Branch has required English/Arabic names, required IANA timezone, paired bounded coordinates and explicit archive actor/time. It has no default timezone, schedule, opening-hours, delivery/capacity fields, or `is_open` state.
- Personal data retention, anonymization, erasure, identifier reuse and legal hold depend on a future approved policy; RESTRICT does not mean keep data forever.
- Registration also needs a resolved full-name destination and approved versioned legal consent evidence before implementation. No profile or consent table is introduced now.

## 9. Traceability and gates

| Approved decision | Specification coverage |
|---|---|
| FS-001–002 | §1, model scope and identity source; profile/consent exclusion. |
| FS-003–004 | UserIdentifier fields and checks; §4 verification candidates; login policy in §8. |
| FS-005–006 | User lifecycle and UserCredential fields; §4/§8 open states and security details. |
| FS-007–008 | §2 and §7 UUID/time strategy. |
| FS-009–010 | Role/Permission/assignment tables; seed exclusion in §4 and §8. |
| FS-011–013 | RolePermission/assignment fields, partial unique indexes, scopes and app invariants. |
| FS-014–015 | Branch field table, required Arabic fields, lifecycle/timezone/coordinate requirements. |
| FS-016–017 | §2, §5–7 referential actions and named constraints/indexes/custom SQL. |
| FS-018 | Environment strategy in the approval record and remaining-decision register; Phase 5.6.3 provisioned the three named targets and Phase 5.6.4.1 independently reverified their identities, role isolation, and empty public schemas. Shadow replay remains unverified. |

**Phase 5.6.4.1 readiness:** Owner recommendation approval is **APPROVED** for FS-001–FS-018 within the recorded scope. Foundation dependency completeness is **READY** for the exact eight-model scope. PostgreSQL environment and database isolation are **READY** for the verified local targets. Field-level specification and executable schema readiness are **BLOCKED** by unresolved values, defaults, predicates, and SQL details. Migration generation and execution are **BLOCKED**; in addition to schema decisions, the Prisma CLI permits target overrides that the current config guard does not reject, and no pre-invocation database-identity check is present. Shadow database provisioning is **READY**, but shadow replay is **NOT_VERIFIED** because no migration exists or was replayed. See [remaining decisions](foundation-schema-remaining-decisions.md) and the [Phase 5.6.4.1 verification](../infrastructure/phase-5.6.4.1-verification.md).

## 10. Phase 5.6.4.1 review overlay

This overlay records verification findings without changing any owner decision or candidate value above.

| Review area | Current result | Evidence / limit |
|---|---|---|
| Owner approval | **APPROVED**, bounded to FS-001–FS-018 | The owner authorization in the Phase 5.6.1 approval instruction names all eighteen IDs, rejects none, and supplies no additional comments. It does not accept ADR-025 as a whole. |
| Model scope and dependency graph | **READY** | The eight approved models map to `users`, `user_identifiers`, `user_credentials`, `roles`, `permissions`, `role_permissions`, `user_role_assignments`, and `branches`. Every FK in the foundation graph points to one of these tables. |
| Field-level decisions | **BLOCKED** | Candidate field types and constraints are documented, but status vocabularies/transitions, some nullability/defaults, predicates, normalizers, and actor/time checks remain proposals or unanswered questions. |
| Live PostgreSQL baseline | **READY** | Read-only checks returned PostgreSQL 18.7 and `uuid_extract_version(uuidv7()) = 7`. The three expected databases were confirmed empty of public application relations, public functions, and `_prisma_migrations`. |
| Target isolation | **READY** | Four allowed connections returned the intended database/user; all eight cross-database attempts failed with SQLSTATE `42501`. |
| Prisma feature compatibility | **CONDITIONALLY_READY** | Prisma CLI/client/adapter are 7.10.1. Native UUID, timestamp, string, decimal, PK/FK/unique and referential-action mappings are available. Partial indexes require preview syntax or reviewed SQL; PostgreSQL CHECK constraints and triggers require reviewed SQL. No foundation schema exists for exact generated-DDL validation. |
| CLI invocation safety | **BLOCKED** | Prisma 7.10.1 supports `--url` overrides for commands including `migrate dev`, and the global `--config` option can load another config. The current config resolver does not reject those options, so configured target checks do not cover every direct CLI invocation. It also does not perform a live `current_database()`/`current_user` preflight immediately before Prisma connects. |
| Migration history access | **BLOCKED pending explicit exclusion** | The current migrator default ACL grants runtime DML on all future migrator-created public tables. If Prisma creates `public."_prisma_migrations"` under that role, the default ACL would grant `bakery_app` DML unless the migration workflow explicitly revokes it or switches to per-table allowlist grants. |
| Shadow replay | **NOT_VERIFIED** | `bakery_shadow_user` owns the isolated database and `public` schema, has no superuser/CREATEDB/CREATEROLE capability, and cannot connect to dev/test. No migration exists; no shadow reset or replay was run. |

### Database-enforced and application-enforced rules

PostgreSQL can enforce row-local nullability, keys, approved closed-value checks, timestamp consistency, identifier uniqueness, assignment scope/branch null-shape, date ordering, and direct self-grant prevention. Named partial unique indexes can enforce one active login identifier, one active primary identifier per user/kind, one active grant per role/permission, and the separate active BUSINESS and BRANCH assignment keys after their exact predicates are approved.

Application transactions must enforce state transition authorization, account activation and login eligibility across rows, role/assignment scope compatibility, active employee membership in a branch, grant authority, independent approval, indirect-escalation prevention, version-counter fan-out, expiry-to-status transitions, and protection of the last eligible Super Admin. The eight-model scope does not add the excluded employee membership or status-history models.

### Migration privilege exclusion

`bakery_migrator` owns migration-created objects in `bakery_dev.public`. Its current default ACL grants `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to `bakery_app` on every future table and `USAGE`, `SELECT` on every future sequence. That policy is not table-specific. The migration workflow must either (a) explicitly revoke all runtime privileges on `public."_prisma_migrations"` after Prisma creates it and assert the revocation in catalog checks, or (b) replace broad default grants with an explicit per-application-table allowlist before schema creation. Other infrastructure tables must also be excluded by the chosen policy. No privilege change was made during this assessment.

### Prisma CLI target guard limit

`prisma.config.ts` selects `MIGRATION_DATABASE_URL`, the test URL, and the explicit shadow URL through the project helper. This protects invocations that load this config and do not supply an overriding datasource. Prisma ORM 7.2 and later accept `--url` for `migrate dev`, `db pull`, and `db push`; 7.10.1 is later than that threshold. The global `--config` option selects an alternate config. Neither is rejected by the current resolver, and no direct CLI wrapper performs a live identity query. All future database CLI execution must remain blocked until a reviewed invocation boundary rejects overrides and verifies the connected target before passing control to Prisma.
