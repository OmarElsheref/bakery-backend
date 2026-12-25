# Foundation database schema approval package

> **Purpose and current status:** historical proposal package reconciled by the owner-provided Phase 5.6.1 approval. FS-001–FS-018 are now approved within the specific scope and conditions in [the owner approval record](foundation-schema-owner-approval.md). This package does not authorize Prisma models, a database command, or migration execution. The [final specification](foundation-schema-final-specification.md) and [remaining-decision register](foundation-schema-remaining-decisions.md) are the current source for field details and unresolved choices.

## 1. Executive summary

The recommended first schema contains exactly eight models: `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, and `Branch`. This is a dependency-complete set for the proposed foreign keys in these eight models. No additional table is required to make those references valid.

`UserIdentifier` and `Branch` are essential dependencies, even though earlier Phase 5.6 candidate lists did not consistently include `UserIdentifier`. The identity design in ADR-003 and the Phase 4.2 ERD already introduce it. `UserRoleAssignment.branch_id` and `Branch.archived_by_user_id` require `Branch`.

This set is a foundation schema, not a working authentication or authorization system. It does not include sessions, recovery proofs, MFA, legal consent, customer/employee profiles, employee-to-branch membership, security-event storage, role seeds, permission seeds, APIs, or services. The absence of `full_name` from `User`, `UserIdentifier`, and the Phase 4.3 `CustomerProfile` proposal is a documented requirements-to-model gap: FR-ID-001 is `DESIGN_DERIVED` and its destination must be resolved before implementing registration, but it does not require a ninth table for this foundation migration.

The owner approved the recommendation scope for all eight models in Phase 5.6.1. **FS-001–FS-018 are approved within the explicit limits below.** Fifteen remaining decision/compatibility groups block executable schema authoring; environment verification separately blocks migration execution. No seed rows are proposed.

## 2. Documents reviewed and decision status

The review used the repository files as the source of truth:

- [ADR-025](../../decisions/025-consolidated-database-design-baseline.md), [ADR-003](../../decisions/003-identity-authorization-schema.md), [ADR-004](../../decisions/004-customers-employees-branches-schema.md), and accepted [ADR-001](../../decisions/001-single-business-architecture.md).
- [Canonical entity registry](database-entity-registry.md), [canonical data dictionary](canonical-data-dictionary.md), [master ERD](master-database-erd.md), [relationship registry](relationship-registry.md), [source-of-truth matrix](source-of-truth-matrix.md), [consolidated decision register](consolidated-decision-register.md), [readiness report](database-design-readiness-report.md), [approval checklist](database-design-approval-checklist.md), [remaining blockers](remaining-blockers.md), and [Phase 5 handoff](phase-5-handoff.md).
- Phase 4.2 [identity dictionary](../identity-authorization/entity-dictionary.md), [identity schema](../identity-authorization/identity-schema.md), [credential schema](../identity-authorization/credentials-schema.md), [role/permission schema](../identity-authorization/roles-permissions-schema.md), [scoped authorization schema](../identity-authorization/scoped-authorization-schema.md), [constraints and indexes](../identity-authorization/constraints-and-indexes.md), and [open decisions](../identity-authorization/open-decisions.md).
- Phase 4.3 [organization dictionary](../customers-employees-branches/entity-dictionary.md), [Branch schema](../customers-employees-branches/branch-schema.md), [constraints and indexes](../customers-employees-branches/constraints-and-indexes.md), and [open decisions](../customers-employees-branches/open-decisions.md).
- Business [functional requirements](../../business/functional-requirements.md), [business rules](../../business/business-rules.md), [open questions](../../business/open-questions.md), [proposed roles](../../business/user-roles.md), and [proposed permissions matrix](../../business/permissions-matrix.md).
- [Phase 5.6 verification](../infrastructure/phase-5.6-verification.md), Phase 5.1–5.5 infrastructure records, actual `package.json`, `prisma.config.ts`, and the model-free `prisma/schema.prisma`.

### What is already approved

- One business with multiple branches and no tenant identifier is an accepted business direction (ADR-001; FR-ORG-001).
- Authentication is required for protected cart, checkout, order, favorite, and loyalty operations (FR-ID-004); a guest is an unauthenticated visitor, not a persisted role (FR-ID-005).
- Existing NestJS, Prisma, PostgreSQL, bilingual API, and logging infrastructure is repository fact. The installed Prisma CLI/Client are 7.10.1; the local Compose image is PostgreSQL 18.7.

### What remains proposed

ADR-003, ADR-004 and ADR-025 remain proposed overall, with the scoped Phase 5.6.1 owner approval now recorded. The canonical registry marks only the eight foundation scopes as approved; field details and unrelated entities remain proposed or open. Dynamic RBAC shape, selected types/timestamp/UUID direction, scope shape and referential actions are approved as specified; exact lifecycle values, several defaults/predicates and technical SQL details remain open.

## 3. Recommended initial model set

| Model / table | Owner and required relations | Security/lifecycle boundary | Current approval status | Source specification |
| --- | --- | --- | --- | --- |
| `User` / `users` (ENT-001) | Identity root; referenced by identifiers, credential, role/grant actors, and branch archive actor. | Principal status; no email/phone/password on row; anonymization is policy controlled. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Identity schema](../identity-authorization/identity-schema.md) |
| `UserIdentifier` / `user_identifiers` (ENT-002) | Identity; required `user_id` → User. | PII/login value; never logged; retire rather than delete where history is referenced. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Identity schema](../identity-authorization/identity-schema.md) |
| `UserCredential` / `user_credentials` (ENT-003) | Identity; required unique `user_id` → User; row optional for a User. | Critical verifier; never plaintext, returned, logged, or indexed by hash. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Credential schema](../identity-authorization/credentials-schema.md) |
| `Role` / `roles` (ENT-011) | Identity; optional self-reference and creator → User; parent of permissions/assignments. | Protected roles are not modified by ordinary operations; archive when referenced. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `Permission` / `permissions` (ENT-012) | Identity; parent of role-permission grants. | Backend-controlled catalogue; deprecate, do not delete referenced definitions. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `RolePermission` / `role_permissions` (ENT-013) | Identity; required Role and Permission; optional grant/approval actor FKs → User. | Retain grant/revoke evidence; regrant with a new row. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `UserRoleAssignment` / `user_role_assignments` (ENT-014) | Identity; required User and Role; optional Branch by scope; optional actor FKs → User. | Access-grant history; direct self-escalation prevention is owner-approved; preserve revoked/expired rows. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Scoped authorization](../identity-authorization/scoped-authorization-schema.md) |
| `Branch` / `branches` (ENT-028) | Organization; optional archive actor → User; target of branch assignment FK. | Public contact/location facts; archive and preserve referencing history. | **FOUNDATION SCOPE APPROVED; FIELD DETAILS OPEN** | [Branch schema](../customers-employees-branches/branch-schema.md) |

### Dependency conclusion

The eight models are sufficient for all proposed FKs inside this scope. The graph has no missing table dependency:

```mermaid
flowchart TD
  U[User] --> UI[UserIdentifier]
  U --> UC[UserCredential]
  U --> R[Role creator]
  R -. optional clone provenance .-> R
  U --> B[Branch archive actor]
  R --> RP[RolePermission]
  P[Permission] --> RP
  U --> RP
  U --> A[UserRoleAssignment]
  R --> A
  B -. branch scope .-> A
```

`EmployeeProfile` and `EmployeeBranchAssignment` are not required to satisfy these FKs. The proposal can enforce that branch-scoped grants point to an existing Branch, and a row CHECK can enforce BUSINESS/null versus BRANCH/non-null. Whether an assignee is an active employee assigned to that branch is a cross-domain rule; it needs a future application transaction and those Organization models if the owner requires it. Adding them now would expand the migration scope.

`LegalDocument`, `LegalDocumentVersion`, and `UserConsent` are not FKs of these models. They are required only if the project implements durable, versioned Terms/Privacy acceptance in this schema. OQ-ID-005 remains open; defer those models to an approved consent design. `SecurityEvent`, sessions, recovery, MFA, and all business-domain models are also deferred.

## 4. Complete proposed field-level specifications

The scalar mappings below follow Prisma ORM 7 conventions: UUID is represented by Prisma `String` with PostgreSQL `uuid`; bounded strings use `String` with `@db.VarChar(n)`/`@db.Char(n)`; `integer` uses `Int`; `smallint` uses `Int @db.SmallInt`; timestamps use `DateTime` with PostgreSQL `timestamptz(3)` for this foundation (FS-008); coordinates use `Decimal @db.Decimal(9, 6)`.

Every Prisma model and field should map explicitly to its snake_case table/column. The default column is a historical proposal where not explicitly settled by FS-001–FS-018. Database-generated UUIDv7 is approved directionally in FS-007, subject to PostgreSQL 18/toolchain verification; exact SQL still needs compatibility validation.

### `User` → `users`

Purpose: stable Identity principal; not a customer or employee profile. No email, phone, full name, password hash, branch, or single role field is proposed here.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Immutable principal key. |
| `accountStatus` | `account_status` | `String @db.Text` / `text` | Required; no default. Candidate: `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED`. | Account lifecycle state. |
| `preferredLanguage` | `preferred_language` | `String @db.VarChar(2)` / `varchar(2)` | Required; caller supplied, no default. | `en` or `ar` in the current proposal. |
| `authorizationVersion` | `authorization_version` | `Int @db.Integer` / `integer` | Required; proposed default `1`. | Cache/token invalidation counter; affected assignments/role-permission changes must bump users transactionally in future services. |
| `lastSuccessfulLoginAt` | `last_successful_login_at` | `DateTime` / `timestamptz(3)` | Optional; no default. | Last successful authentication instant; failures do not update it. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz(3)` | Required; initial DB default plus trigger-managed updates at `TIMESTAMPTZ(3)`. | UTC last mutable account change. |

### `UserIdentifier` → `user_identifiers`

Purpose: exact email/phone value linked to a principal, with verification and change history. This model is introduced in ADR-003. It is the proposed sole source of login/contact email and phone values; these values should not be duplicated on `User` or `CustomerProfile`.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Identifier-row key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required FK → `users.id`. | Owning principal. |
| `identifierKind` | `identifier_kind` | `String @db.Text` / `text` | Required; no default. Candidate `EMAIL` or `PHONE`. | Identifier type. |
| `canonicalValue` | `canonical_value` | `String @db.Text` / `text` | Required; no default. | Normalized uniqueness/login lookup value; sensitive and never logged. |
| `displayValue` | `display_value` | `String @db.Text` / `text` | Optional; no default. | User-facing form if needed; source says it may be minimized/omitted, so retaining the field needs owner confirmation. |
| `loginEnabled` | `login_enabled` | `Boolean` / `boolean` | Required; proposed default `false`. | Whether lookup may authenticate; enable only under approved uniqueness/verification policy. |
| `isPrimary` | `is_primary` | `Boolean` / `boolean` | Required; proposed default `false`. | Preferred contact of this kind; does not imply login or verification. |
| `verificationState` | `verification_state` | `String @db.Text` / `text` | Required; no default. Candidate `UNVERIFIED`, `VERIFIED`, `REJECTED`. | Current verification state. |
| `verifiedAt` | `verified_at` | `DateTime` / `timestamptz(3)` | Optional; no default. | Verification instant. |
| `identifierRevision` | `identifier_revision` | `Int @db.Integer` / `integer` | Required; proposed default `1`; positive. | Revision for the rare in-place change; preferred flow creates a new identifier row. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC creation instant. |
| `retiredAt` | `retired_at` | `DateTime` / `timestamptz(3)` | Optional; no default. | Retires an old identifier while retaining evidence/history. |

### `UserCredential` → `user_credentials`

Purpose: optional one-to-one local password verifier. Never store plaintext, password confirmation, reset links, or recoverable passwords.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Credential-row key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required UNIQUE FK → `users.id`. | Enforces at most one local password credential per User. |
| `passwordHash` | `password_hash` | `String @db.Text` / `text` | Required; no default. | Self-describing reviewed password verifier; never returned or logged. |
| `hashFormatVersion` | `hash_format_version` | `Int @db.SmallInt` / `smallint` | Required; proposed default `1`; positive. | Application interpretation/upgrade marker, not algorithm ID replacement. |
| `credentialVersion` | `credential_version` | `Int @db.Integer` / `integer` | Required; proposed default `1`; positive. | Increment on reset/change/revocation if used to invalidate authenticated state. |
| `passwordChangedAt` | `password_changed_at` | `DateTime` / `timestamptz(3)` | Required when row is created; no default specified. | Latest successful set/change event. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz(3)` | Required; initial DB default plus trigger-managed updates at `TIMESTAMPTZ(3)`. | UTC verifier/format update instant. |

### `Role` → `roles`

Purpose: stable named bundle of permissions. Roles are assigned through `UserRoleAssignment`; they are not one role enum on User.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Role key. |
| `roleCode` | `role_code` | `String @db.VarChar(80)` / `varchar(80)` | Required UNIQUE; no default. | Stable lowercase machine code; exact catalogue not approved. |
| `displayNameEn` | `display_name_en` | `String @db.VarChar(120)` / `varchar(120)` | Required; no default. | English operator label. |
| `displayNameAr` | `display_name_ar` | `String @db.VarChar(120)` / `varchar(120)` | Required; no default. | Arabic operator label; required by FS-014. |
| `descriptionEn` | `description_en` | `String? @db.Text` / `text` | Optional; no default. | English purpose/guardrail. |
| `descriptionAr` | `description_ar` | `String? @db.Text` / `text` | Optional; no default. | Arabic description. |
| `isSystem` | `is_system` | `Boolean` / `boolean` | Required; proposed default `false`. | Definition controlled by backend releases. |
| `isProtected` | `is_protected` | `Boolean` / `boolean` | Required; proposed default `false`. | Ordinary admin operations must not modify/delete protected role. Flag alone is not security enforcement. |
| `roleStatus` | `role_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `ARCHIVED`. | Role lifecycle. |
| `scopePolicy` | `scope_policy` | `String @db.Text` / `text` | Required; no default. Candidate `BUSINESS_ONLY`, `BRANCH_ONLY`, `BUSINESS_OR_BRANCH`. | Allowed assignment scope; cross-row check against assignment is application logic. |
| `basedOnRoleId` | `based_on_role_id` | `String? @db.Uuid` / `uuid` | Optional self-FK; no default. | Clone provenance, not live inheritance. |
| `createdByUserId` | `created_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Creator; null only for approved system provisioning. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz(3)` | Required; initial DB default plus trigger-managed updates at `TIMESTAMPTZ(3)`. | UTC descriptive/status update instant. |
| `archivedAt` | `archived_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Archive time. |

### `Permission` → `permissions`

Purpose: backend-owned authorization capability catalogue. Admins may assign defined capabilities to roles but should not invent arbitrary permission codes.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Permission key. |
| `permissionCode` | `permission_code` | `String @db.VarChar(160)` / `varchar(160)` | Required UNIQUE; no default. | Stable `resource.action` code; examples are not approved catalogue. |
| `resourceCode` | `resource_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Code prefix/resource. |
| `actionCode` | `action_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Code suffix/action. |
| `groupCode` | `group_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Backend-defined catalogue group. |
| `descriptionEn` | `description_en` | `String @db.Text` / `text` | Required; no default. | English curator explanation. |
| `descriptionAr` | `description_ar` | `String @db.Text` / `text` | Required; no default. | Arabic curator explanation; required by FS-014. |
| `permissionStatus` | `permission_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `DEPRECATED`. | Deprecate rather than delete referenced codes. |
| `isProtected` | `is_protected` | `Boolean` / `boolean` | Required; proposed default `true`. | Definition changes only through controlled release/catalogue sync. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC catalogue addition instant. |
| `deprecatedAt` | `deprecated_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Retirement instant. |

### `RolePermission` → `role_permissions`

Purpose: explicit role-to-permission grant history. A revoked pair remains and a later re-grant is a new row.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Grant-history key. |
| `roleId` | `role_id` | `String @db.Uuid` / `uuid` | Required FK → `roles.id`. | Role receiving capability. |
| `permissionId` | `permission_id` | `String @db.Uuid` / `uuid` | Required FK → `permissions.id`. | Backend-defined capability. |
| `grantStatus` | `grant_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `REVOKED`. | Grant lifecycle. |
| `grantedAt` | `granted_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | Grant instant. |
| `grantedByUserId` | `granted_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; null only for controlled system provisioning. | Grant actor. |
| `approvedByUserId` | `approved_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Separate approver if selected policy requires one. |
| `approvedAt` | `approved_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Approval instant. |
| `revokedAt` | `revoked_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Revocation instant. |
| `reasonCode` | `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | Optional; no default. | Allowlisted reason for high-risk changes. |

### `UserRoleAssignment` → `user_role_assignments`

Purpose: history-bearing grant of one role to one user at business or branch scope.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Assignment-history key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required FK → `users.id`. | Assigned principal. |
| `roleId` | `role_id` | `String @db.Uuid` / `uuid` | Required FK → `roles.id`. | Assigned role. |
| `scopeType` | `scope_type` | `String @db.Text` / `text` | Required; no default. Candidate `BUSINESS` or `BRANCH`. | Business-wide or one branch. |
| `branchId` | `branch_id` | `String? @db.Uuid` / `uuid` | Optional FK → `branches.id`; required iff `scopeType=BRANCH`. | Branch scope; null iff BUSINESS. |
| `assignmentStatus` | `assignment_status` | `String @db.Text` / `text` | Required; no default. Candidate `PENDING_APPROVAL`, `ACTIVE`, `REVOKED`, `EXPIRED`, `DENIED`. | Grant lifecycle. |
| `effectiveAt` | `effective_at` | `DateTime?` / `timestamptz(3)` | Optional until approval; no default. | Start instant. |
| `expiresAt` | `expires_at` | `DateTime?` / `timestamptz(3)` | Optional; null means no scheduled end in current proposal. | End instant. |
| `assignedByUserId` | `assigned_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; null only for controlled bootstrap/system work. | Grant initiator. |
| `approvedByUserId` | `approved_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Separate approver when policy requires. |
| `approvedAt` | `approved_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Approval instant. |
| `revokedByUserId` | `revoked_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Revoking actor. |
| `revokedAt` | `revoked_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Revocation instant. |
| `reasonCode` | `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | Optional; no default. | Bounded reason; sensitive grants should require one if policy approves. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | Request/grant row creation instant. |

### `Branch` → `branches`

Purpose: operational location inside the single approved business. It is not a tenant, business entity, or subscription boundary.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; database-generated UUIDv7 (`uuidv7()`), subject to PostgreSQL 18/toolchain verification. | Stable branch key. |
| `branchCode` | `branch_code` | `String @db.VarChar(32)` / `varchar(32)` | Required UNIQUE; no default; normalized and never reused after archive. | Stable internal code. |
| `nameEn` | `name_en` | `String @db.VarChar(140)` / `varchar(140)` | Required; no default. | English branch name. |
| `nameAr` | `name_ar` | `String @db.VarChar(140)` / `varchar(140)` | Required; no default. | Arabic branch name; required by FS-014. |
| `descriptionEn` | `description_en` | `String? @db.Text` / `text` | Optional; no default. | English description. |
| `descriptionAr` | `description_ar` | `String? @db.Text` / `text` | Optional; no default. | Arabic description. |
| `contactEmail` | `contact_email` | `String? @db.VarChar(254)` / `varchar(254)` | Optional; no default. | Public branch contact; not a login identifier. |
| `contactPhone` | `contact_phone` | `String? @db.VarChar(16)` / `varchar(16)` | Optional; no default. | E.164 contact number. |
| `countryCode` | `country_code` | `String @db.Char(2)` / `char(2)` | Required; no default. | Uppercase ISO 3166-1 alpha-2; no Egypt-only default. |
| `administrativeArea` | `administrative_area` | `String? @db.VarChar(120)` / `varchar(120)` | Optional; no default. | Province/state/governorate. |
| `city` | `city` | `String @db.VarChar(120)` / `varchar(120)` | Required; no default. | City/locality. |
| `district` | `district` | `String? @db.VarChar(120)` / `varchar(120)` | Optional; no default. | District/neighborhood. |
| `addressLine1` | `address_line_1` | `String @db.VarChar(240)` / `varchar(240)` | Required; no default. | Primary street/building address. |
| `addressLine2` | `address_line_2` | `String? @db.VarChar(240)` / `varchar(240)` | Optional; no default. | Additional address line. |
| `latitude` | `latitude` | `Decimal? @db.Decimal(9, 6)` / `numeric(9,6)` | Optional; no default. | Latitude; paired with longitude and bounded. |
| `longitude` | `longitude` | `Decimal? @db.Decimal(9, 6)` / `numeric(9,6)` | Optional; no default. | Longitude; paired with latitude and bounded. |
| `timeZone` | `time_zone` | `String @db.VarChar(64)` / `varchar(64)` | Required; no default. | IANA zone; validate against deployed timezone database. |
| `branchStatus` | `branch_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, `ARCHIVED`. | Lifecycle/restriction state; not current opening-hours state. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz(3)` | Required; database-generated at approved `TIMESTAMPTZ(3)` precision. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz(3)` | Required; initial DB default plus trigger-managed updates at `TIMESTAMPTZ(3)`. | UTC last update instant. |
| `archivedAt` | `archived_at` | `DateTime?` / `timestamptz(3)` | Optional; no default. | Archive instant. |
| `archivedByUserId` | `archived_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Archiving actor. |

### Field-definition gaps and contradictions

- FR-ID-001 says a registration screen collects full name, email, phone, password, confirmation, and policy acceptance. `UserIdentifier` owns email/phone and `UserCredential` owns the verifier, but none of the eight models has `full_name`. Phase 4.3 `CustomerProfile` also omits it. Recommendation: keep names out of the foundation `User`, decide a Customer-owned field before registration work, and do not silently add it here.
- FR-ID-001's Terms/Privacy acceptance is not represented by the eight models. Because OQ-ID-005 is open, recommend deferring `UserConsent` and its document/version dependencies until legal/product review; registration cannot be fully implemented until then.
- The owner approval resolves UUIDv7 direction, `TIMESTAMPTZ(3)`, creation defaults, and trigger-owned `updated_at`. Candidate status transitions, non-foundation field defaults, verification/recovery detail, role catalogue, approval actor rules, and privacy retention remain open as recorded in the final specification.
- Some consistency rules are named but their exact predicate is not: `approved_by_user_id`/`approved_at` pairing; assignment `ACTIVE` prerequisites; `ARCHIVED`/`archived_at`/actor combinations; and reactivation/retirement behavior. Exact checks must be approved before SQL is authored.

## 5. Relationships, integrity, and lifecycle

| Relationship | Cardinality and requiredness | Recommended referential action | Rationale |
| --- | --- | --- | --- |
| `User` → `UserIdentifier` | One User to zero or many identifiers; each identifier requires one User. | `ON DELETE RESTRICT`, `ON UPDATE RESTRICT`. | Keep verification/recovery references and identity history intact; primary keys are immutable. |
| `User` → `UserCredential` | One User to zero or one credential; each credential requires one User; `user_id` unique. | RESTRICT / RESTRICT. | Preserve credential history and prevent account deletion from silently removing auth evidence. |
| `Role` → `Role` (`based_on_role_id`) | A role may have zero or one source role; source can have many clones. | RESTRICT / RESTRICT. | Clone provenance remains available; this is not inheritance. |
| `User` → `Role` (`created_by_user_id`) | A creator may be absent for controlled provisioning; one User may create many roles. | RESTRICT / RESTRICT. | Preserve attribution where present; no cascade. |
| `Role` → `RolePermission` | One Role to zero or many permission-history rows; each row requires a Role. | RESTRICT / RESTRICT. | Archive role and preserve grant/revoke history. |
| `Permission` → `RolePermission` | One Permission to zero or many grant-history rows; each row requires a Permission. | RESTRICT / RESTRICT. | Deprecate a permission instead of deleting referenced history. |
| `User` → `RolePermission` (grantor/approver) | Each actor FK optional; one User may act on many rows. | RESTRICT / RESTRICT. | System actor can be null only under approved provisioning; preserve attribution. |
| `User`/`Role` → `UserRoleAssignment` | Every assignment requires one User and one Role; each parent may have many historical assignments. | RESTRICT / RESTRICT. | Revoke/expire rather than delete grant history. |
| `Branch` → `UserRoleAssignment` | A branch has zero or many assignment rows; assignment Branch is nullable only for BUSINESS scope. | RESTRICT / RESTRICT. | Prevent branch deletion from erasing grants. |
| `User` → `UserRoleAssignment` actor fields | Initiator, approver, and revoker are optional User refs in the proposal. | RESTRICT / RESTRICT. | Keep audit attribution and history. |
| `User` → `Branch` (`archived_by_user_id`) | Archive actor is optional; one User may archive many branches. | RESTRICT / RESTRICT. | Preserve archive attribution; controlled/system action may be unattributed only if approved. |

All primary keys are proposed immutable. No broad `CASCADE`, `SET NULL`, or tenant column is recommended. Status changes, grants, revocations, and archiving should preserve history. User anonymization and identifier erasure must be handled by a reviewed privacy lifecycle, not a cascade.

## 6. Database constraints, indexes, and custom SQL

The following names apply the proposed Phase 4 naming convention and are recommendations, not existing approved names.

### Primary and unique constraints

| Table | Proposed constraint/index | Columns and predicate |
| --- | --- | --- |
| `users` | `pk_users` | Primary key (`id`). |
| `user_identifiers` | `pk_user_identifiers` | Primary key (`id`). |
| `user_identifiers` | `uq_user_identifiers_active_login` | Unique (`identifier_kind`, `canonical_value`) where `login_enabled=true AND retired_at IS NULL`. |
| `user_identifiers` | `uq_user_identifiers_primary_per_kind` | Unique (`user_id`, `identifier_kind`) where `is_primary=true AND retired_at IS NULL`. |
| `user_credentials` | `pk_user_credentials` | Primary key (`id`). |
| `user_credentials` | `uq_user_credentials_user_id` | Unique (`user_id`), enforcing at most one password credential per User. |
| `roles` | `pk_roles` | Primary key (`id`). |
| `roles` | `uq_roles_role_code` | Unique (`role_code`). |
| `permissions` | `pk_permissions` | Primary key (`id`). |
| `permissions` | `uq_permissions_permission_code` | Unique (`permission_code`). |
| `role_permissions` | `pk_role_permissions` | Primary key (`id`). |
| `role_permissions` | `uq_role_permissions_active_pair` | Unique (`role_id`, `permission_id`) where `grant_status='ACTIVE'`; retains revoked history. |
| `user_role_assignments` | `pk_user_role_assignments` | Primary key (`id`). |
| `user_role_assignments` | `uq_user_role_assignments_active_business` | Unique (`user_id`, `role_id`) where `scope_type='BUSINESS' AND assignment_status='ACTIVE'`. |
| `user_role_assignments` | `uq_user_role_assignments_active_branch` | Unique (`user_id`, `role_id`, `branch_id`) where `scope_type='BRANCH' AND assignment_status='ACTIVE'`. |
| `branches` | `pk_branches` | Primary key (`id`). |
| `branches` | `uq_branches_branch_code` | Unique (`branch_code`); code is never reused after archive. |

The two assignment partial uniques are necessary because ordinary PostgreSQL uniqueness treats NULL values as distinct and would otherwise allow duplicate active BUSINESS rows with `branch_id=NULL`. No composite unique constraint should be treated as a replacement.

### CHECK constraints

Prisma ORM v7.10.1 does not provide a schema-language authoring surface for PostgreSQL CHECK constraints. Keep every required CHECK in a reviewed, immutable migration SQL file; use descriptive names below. Verify them against PostgreSQL catalogs in addition to Prisma schema checks.

| Table | Proposed CHECK | Rule |
| --- | --- | --- |
| `users` | `ck_users_account_status` | `account_status` must be in the owner-approved final set; exact values remain open. |
| `users` | `ck_users_preferred_language` | `preferred_language IN ('en','ar')`. |
| `users` | `ck_users_authorization_version_positive` | `authorization_version > 0`. |
| `user_identifiers` | `ck_user_identifiers_kind` | Kind is `EMAIL` or `PHONE`. |
| `user_identifiers` | `ck_user_identifiers_phone_e164` | If kind is `PHONE`, canonical value matches the approved E.164 pattern. |
| `user_identifiers` | `ck_user_identifiers_verification` | State is allowed; `VERIFIED` requires non-null `verified_at`; exact state/timestamp pairing needs approval. |
| `user_identifiers` | `ck_user_identifiers_revision_positive` | `identifier_revision > 0`. |
| `user_credentials` | `ck_user_credentials_hash_format_version_positive` | `hash_format_version > 0`. |
| `user_credentials` | `ck_user_credentials_credential_version_positive` | `credential_version > 0`. |
| `roles` | `ck_roles_role_code_format` | Stable lowercase role-code format. |
| `roles` | `ck_roles_status_archive_consistency` | Role status/archive timestamp agree; exact predicate must be approved. |
| `roles` | `ck_roles_scope_policy` | `scope_policy` is in the approved set. |
| `roles` | `ck_roles_system_protection` | Candidate rule: system role implies protected role. |
| `permissions` | `ck_permissions_code_format` | Lowercase `resource.action`; `resource_code` and `action_code` match code parts. |
| `permissions` | `ck_permissions_status_deprecation_consistency` | Candidate status/deprecated timestamp consistency; exact predicate needs approval. |
| `role_permissions` | `ck_role_permissions_status_timestamp_consistency` | Active/revoked state and `revoked_at` agree; approval actor/time pair remains TBD. |
| `user_role_assignments` | `ck_user_role_assignments_scope_branch` | BUSINESS iff `branch_id IS NULL`; BRANCH iff `branch_id IS NOT NULL`. |
| `user_role_assignments` | `ck_user_role_assignments_expiry_after_effective` | If both values exist, `expires_at > effective_at`. |
| `user_role_assignments` | `ck_user_role_assignments_status_timestamp_consistency` | Candidate lifecycle/timestamp consistency; exact ACTIVE approval rule needs owner choice. |
| `user_role_assignments` | `ck_user_role_assignments_no_direct_self_grant` | Prevent direct `assigned_by_user_id = user_id` where the approved bootstrap exception does not apply. |
| `branches` | `ck_branches_code_nonblank_normalized` | Normalized, nonblank branch code. |
| `branches` | `ck_branches_display_name_nonblank` | At least one provided localized name is nonblank. |
| `branches` | `ck_branches_country_code` | Uppercase ISO alpha-2 country code. |
| `branches` | `ck_branches_phone_e164` | Contact phone is null or normalized E.164. |
| `branches` | `ck_branches_coordinates_pair_bounds` | Latitude/longitude both null or both present and within valid ranges. |
| `branches` | `ck_branches_status_archive_consistency` | Archive status/time/actor relation follows the approved lifecycle policy. |

These checks cannot by themselves enforce cross-row or actor-authority rules. Role scope versus `Role.scope_policy`, active employee branch membership, grantor delegation authority, no indirect privilege escalation, authorization-version fan-out, and “at least one Super Admin remains” require restricted write paths plus reviewed application transactions/locking. An `is_protected` flag alone is not protection.

### Standard indexes

| Table | Proposed index | Purpose |
| --- | --- | --- |
| `user_identifiers` | `ix_user_identifiers_user_kind_retired` on (`user_id`, `identifier_kind`, `retired_at`) | Read a user's current/historical identifiers by kind. |
| `roles` | Optional `ix_roles_role_status` on (`role_status`) | Add only if measured admin-list queries need it. |
| `permissions` | `ix_permissions_group_status` on (`group_code`, `permission_status`) | Backend catalogue listing. |
| `role_permissions` | `ix_role_permissions_role_status` on (`role_id`, `grant_status`) | Effective role permissions and history. |
| `role_permissions` | `ix_role_permissions_permission_status` on (`permission_id`, `grant_status`) | Permission impact/deprecation. |
| `user_role_assignments` | `ix_user_role_assignments_user_status_scope` on (`user_id`, `assignment_status`, `scope_type`) | Resolve a user's grants. |
| `user_role_assignments` | `ix_user_role_assignments_role_status` on (`role_id`, `assignment_status`) | Revoke/measure impact of role changes. |
| `user_role_assignments` | `ix_user_role_assignments_branch_status` on (`branch_id`, `assignment_status`) | Branch-scoped administrative lookups. |
| `branches` | Optional `ix_branches_status_city` on (`branch_status`, `city`) | Directory/admin query only if measured. |

Do not add a standalone index on a field already covered by a primary/unique index. Add FK lookup indexes only when the documented access or parent-maintenance pattern warrants them. No JSONB, expression, trigram, extension, or speculative search indexes are needed by these eight models.

## 7. UserIdentifier design review and recommendation

ADR-003 introduced `UserIdentifier` as a proposed separate entity. It belongs to Identity, has a required FK to User, and stores exact email/phone revisions. `User` itself contains neither email nor phone. The `UserIdentifier` row is the sole authority for canonical/display email and phone values; no duplicate login contact should be added to `User` or `CustomerProfile`.

| Question | Recommendation for owner review |
| --- | --- |
| Identifier types | Keep text `EMAIL` and `PHONE` values in `identifier_kind`; no other types in this migration. |
| Email normalization | Trim input and persist a deterministic case-insensitive canonical form in `canonical_value`; preserve original input in optional `display_value` only if the UI needs it. Exact canonicalization implementation must be settled and tested before auth APIs. Do not rely on an unselected database collation or `citext`. |
| Phone normalization | Use E.164 in `canonical_value`; do not infer country from branch/browser language. |
| Uniqueness | Enforce uniqueness for current login-enabled values by `(identifier_kind, canonical_value)` with `login_enabled=true AND retired_at IS NULL`. This reserves pending login identifiers and blocks concurrent duplicate claims. Contact-only phones may be shared; login-enabled phones must be unambiguous. |
| Primary identifier | At most one current primary per User and kind with a partial unique index. Primary does not imply verified or login-enabled. |
| Verification | Bind proof to identifier-row ID; `verified_at` is set only after successful proof. Recommend recovery/protected changes require verified email. Whether every sign-in requires verification remains an owner choice under OQ-ID-001. |
| Phone login | Recommend keep phone contact-only and `login_enabled=false` until owner approves verification, sharing, and account lookup under OQ-ID-002. |
| Identifier change | Insert a new pending row, verify the exact new row, then retire the prior row according to policy. Never let an old token verify a new address. |
| Removal/history | Set `retired_at` and preserve referenced history. Whether/when a canonical value can be redacted or reused depends on OQ-DATA-001 and the proof/token retention design. |
| Account recovery | Recovery-token records are out of scope here; a future PasswordResetToken must reference the exact `UserIdentifier`, never only a mutable User contact column. |

The separate identifier model avoids stale-token ambiguity and allows contact-only phone sharing without making it an ambiguous login key. It adds joins, partial uniqueness, PII retention work, and future proof transactions. The simpler alternative is nullable email/phone on User, but that loses contact revisions and exact proof targets. No source currently proves that one immutable email and one phone per principal are sufficient, so the separate model is the recommendation.

## 8. Identity and credential decisions

- **Unified identity:** one stable User principal; customer and employee profiles remain separate domain models. An individual may later have both. Do not persist a Guest role.
- **Email/phone:** keep values on UserIdentifier only. Preserve canonical/display distinction; no raw value in logs, audit metadata, or metrics.
- **Account lifecycle:** current candidate text set is `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED`. Recommend a DB CHECK for the accepted set, while transition rules belong to a future application state machine. Exact path (including reactivation and anonymization) is not defined.
- **Credential ownership:** optional UserCredential one-to-one; no hash on User or profile. Password verifier is text and never indexed/serialized/logged. No uniqueness constraint on password hash.
- **Password policy:** Argon2id and the 12–128 character bound are approved foundation direction. Cost parameters require target-hardware benchmark; character counting, normalization, compromise checks, throttling/lockout, MFA and credential-reset consequences remain authentication-phase decisions.
- **Sessions and rotation:** Session and token models are deferred. The `credential_version` field can support future invalidation, but exact session expiry, refresh rotation, replay and revocation policy remains OQ-ID-004/007 and is not schema behavior in this migration.
- **Deletion/anonymization:** RESTRICT protects FKs. Recommend transition User to an approved terminal/anonymized state and retire identifiers; do not cascade-delete role, credential, identifier or grant history. Actual redaction, retention periods, and legal holds require OQ-DATA-001 and OQ-AUD-001.
- **UUID:** FS-007 approves PostgreSQL native `uuid` with database-generated UUIDv7 on PostgreSQL 18, conditional on actual compatibility verification. The preferred Prisma mapping is `@default(dbgenerated("uuidv7()")) @db.Uuid`; no UUIDv4 or application-side fallback is authorized.
- **Timestamps:** FS-008 approves UTC `TIMESTAMPTZ(3)`, database creation defaults, and a database trigger as the sole `updated_at` authority. Do not add Prisma `@updatedAt`. Trigger SQL, function ownership, clock semantics and generated-value behavior remain to be documented and verified.
- **Separation of DB/service rules:** CHECK/UNIQUE/FK should enforce local row shape, durable lookup uniqueness, and referential integrity. Password verification/hash upgrades, rate limits, login gates, credential/session revocation, authorization checks, status transitions, and audit emission belong to future application use cases.

## 9. RBAC decisions

### Proposed database shape

FS-009–FS-013 approve dynamic Role and Permission tables, explicit RolePermission grant history, history-bearing UserRoleAssignment, multiple assignments, BUSINESS/BRANCH scope, and no Guest role, tenant ID or single hardcoded role. `BUSINESS_ONLY`, `BRANCH_ONLY`, and `BUSINESS_OR_BRANCH` remain candidate `scope_policy` values; the owner did not approve that value set or role catalogue.

### PostgreSQL responsibilities

- PKs, FKs, unique role/permission codes, active unique role-permission pair, and the two active assignment unique predicates.
- CHECKs for status/value allowlists, positive versions, identifier kind/phone shape/verified timestamp, role/permission code parts, branch coordinates/country/phone, branch/scope pairing, status/timestamp consistency, and `expires_at > effective_at`.
- `ON DELETE RESTRICT` for all foreign keys so archived/deprecated/revoked history survives.
- Optional direct self-grant CHECK (`assigned_by_user_id <> user_id`) unless a documented controlled bootstrap case must bypass it.

### Future application/operational responsibilities

- Role scope policy must match assignment scope; the DB CHECK cannot inspect another row.
- Actor must have authority to grant/revoke that role/scope; operation permissions do not imply grant authority.
- Active branch-scoped staff must satisfy the future Organization membership policy. If this must be a database invariant, owner approval must expand scope to `EmployeeProfile` and `EmployeeBranchAssignment`; otherwise enforce through an owning application transaction.
- High-risk grants may require an independent approver and reason. The exact protected roles, thresholds, separation-of-duties, self-escalation paths, and admin workflows remain OQ-ORG-003/004, OQ-ADM-001, and OQ-AUD-002.
- A protected role cannot be protected by a boolean alone. Use DB privileges/controlled release and application checks.
- “At least one active business-wide Super Admin remains” is an aggregate invariant, not a CHECK. If adopted, serialize grant/revoke/suspension/archive transactions on the protected role row and recount eligible assignments before commit; restrict alternate writers.
- Role-permission changes must increment affected users' `authorization_version` in the same future transaction. This cannot be guaranteed by the listed row FKs/checks alone.

### Role/permission catalog contents

Do not seed role or permission rows in this phase. Proposed role codes such as `super_admin`, `branch_manager`, and other entries in `user-roles.md` are examples, not an accepted fixed role catalogue. Permission code examples in `permissions-matrix.md` are not an approved executable catalogue. Define and review the initial codes and bundles alongside later RBAC service/seed work; the empty-table migration does not need those records.

## 10. Branch decisions

### Field groups

The owner approved the proposed Branch field set in FS-014, with the explicit modification that both `name_en` and `name_ar` are required. Other field requiredness follows the field-level table; this does not approve candidate status literals or unspecified defaults.

FS-014 approves preserving the Phase 4.3 Branch field list instead of silently reducing it. Optional descriptions, contact details, administrative area, district, address line 2, and coordinates retain their proposed optionality. Both `name_en` and `name_ar` are required. The [final foundation specification](foundation-schema-final-specification.md) is the current field-level definition.

### Branch lifecycle and relationships

- Keep `branch_code` unique as a foundation invariant. Exact normalization and reuse-after-archive behavior remain owner decisions (RD-011).
- Proposed status values are `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, and terminal `ARCHIVED`. `ACTIVE` does not mean “open now.” Do not add `is_open`.
- Recommend archive instead of DELETE. All history and scope FKs use RESTRICT. Exact transition permissions, emergency closure behavior, archive actor requirement, and status/archive timestamp pairing need owner approval.
- Validate time-zone names against the deployed IANA database at the write boundary; a varchar CHECK alone cannot guarantee an installed/valid zone. Do not hardcode Cairo as a universal default.
- No tenant/business ID, BranchSetting, schedule, delivery zone, capacity, pricing, inventory, or branch API is included.
- Branch is required for branch-scoped UserRoleAssignment and optional archive-actor attribution. Branch operating hours and employee membership are separate future entities and not FK dependencies of the listed tables.

## 11. ADR-025 review

| Item | Review |
| --- | --- |
| Title | **ADR 025: Consolidated database design baseline**. |
| Current status | Proposed overall; the owner recorded scoped approval of FS-001–FS-018. Do not mark this ADR Accepted as a whole. |
| Problem | Phase 4 design proposals have gaps and unresolved OQs; a common review baseline is needed before platform/schema work. |
| Proposed decision | Use Phase 4.12 review as a navigation baseline; treat 327 entities and 580 relationship assertions as design candidates/evidence rather than approved tables/FKs; preserve source OQs and status; proceed with bounded Phase 5 infrastructure only after separate authorization. |
| Alternatives | Do not migrate all dictionary rows; do not replace source docs with an invented schema; do not close OQs based on recommendations. |
| Consequences | Coherent review traceability, but field types/defaults/actions remain incomplete; platform/owner decisions gate each executable model; no broad schema mandate. |
| Models affected here | `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, `Branch`; exact initial recommendation scope is owner-approved, while field-level blockers remain. |
| Required dependencies | `UserIdentifier` for exact email/phone; `User` for all actor/identity FKs; `Branch` for branch scope and archive actor; `Role`/`Permission` for explicit join; no additional table for these listed FKs. |
| Unresolved | Exact field/status/default/constraint decisions and verified migration/shadow target. |

### Exact ADR/owner decisions requested

1. ADR-025 remains proposed overall; the owner has not accepted it as a whole.
2. The exact eight-model recommendation set is approved; resolve the remaining details in the linked decision register.
3. Decide any requested scope change, especially `UserCredential` inclusion, registration full-name destination, versioned consent models, or employee branch-membership tables.
4. FS-001–FS-018 are approved within scope. Do not reopen them; close only the residual details listed in foundation-schema-remaining-decisions.md.
5. Keep unrelated pricing, inventory, finance, marketing and other Phase 4 questions open; they are not dependencies of this initial schema.

## 12. Owner disposition of FS-001–FS-018

The previous unresolved register is superseded by this owner disposition. All 18 recommendations are **APPROVED within their specific scope and conditions**. This does not close source OQs, approve unspecified details, or mark all fields executable. See the [owner record](foundation-schema-owner-approval.md), [final specification](foundation-schema-final-specification.md), and [remaining decisions](foundation-schema-remaining-decisions.md).

| ID | Owner-approved recommendation | Conditions / details still open |
| --- | --- | --- |
| FS-001 | Exactly User, UserIdentifier, UserCredential, Role, Permission, RolePermission, UserRoleAssignment, Branch. | No new dependency/model without owner approval. |
| FS-002 | UserIdentifier owns email/phone; no name on User or profiles/consent tables here. | Name destination and versioned consent design before registration. |
| FS-003 | Deterministic email, E.164 phone, EMAIL/PHONE kinds, active login uniqueness, preserved history, retirement, one active primary per user/kind. | Exact normalizer, alias/reuse/reassignment/race/recovery rules. |
| FS-004 | Verification required before normal email/phone login; recovery uses eligible verified identifier; sensitive changes require verification. | Exact states, transitions and recovery eligibility. |
| FS-005 | Explicit lifecycle, controlled transitions, preserved history, no destructive cascade. | Exact account statuses and transition matrix. |
| FS-006 | Optional one-to-one UserCredential, Argon2id, 12–128 characters, verifier only, format/version and change time. | Argon2id cost benchmark, character definition, rehash/invalidation policy. |
| FS-007 | PostgreSQL 18 native UUID, DB-generated UUIDv7, immutable IDs. | Compatibility is conditional; verify actual server/toolchain; no UUIDv4/app fallback. |
| FS-008 | TIMESTAMPTZ(3), UTC, DB creation defaults, DB trigger-managed updated_at, no competing Prisma @updatedAt. | Trigger function/names/clock semantics and SQL verification. |
| FS-009 | Dynamic RBAC tables and multi-assignment, system/custom/protected concepts, no Guest role/role column/tenant. | Catalogue and grant authority details remain later decisions. |
| FS-010 | No role, permission, admin, branch, user or sample seed rows. | Catalogue seed phase is deferred. |
| FS-011 | RolePermission grant/revoke history, active uniqueness, new row on regrant, actors/approval/revocation/reason fields. | Sensitive-action classification and actor consistency. |
| FS-012 | BUSINESS/BRANCH scope shape, Branch FK, role-scope compatibility, future employee membership transaction. | Exact role scope vocabulary; no employee membership model now. |
| FS-013 | Historical assignments, separate active uniqueness, direct self-escalation prevention, actor/revoker/effective/expiry fields. | Exact status/predicate and approval rules; no `now()` index predicate. |
| FS-014 | Proposed Branch field set; Branch.nameAr, Role.displayNameAr and Permission.descriptionAr required. | Other proposed defaults/check exactness not implicitly approved. |
| FS-015 | Branch lifecycle/archive and required IANA zone without a default; archive actor/time. | Exact status and transition policy. |
| FS-016 | All FKs RESTRICT on delete and update; immutable IDs and preserved history. | Privacy retention/anonymization/reuse policy remains separate. |
| FS-017 | Named PK/FK/unique/NOT NULL/CHECK/partial unique/justified index invariants; reviewed custom SQL where necessary. | Do not auto-enable Prisma preview; verify exact syntax and preserve custom SQL. |
| FS-018 | Isolated `bakery_dev`, `bakery_test`, `bakery_shadow` strategy; no production/reset without authorization. | Existence, version, contents, isolation and permissions are unverified. |
## 13. Prisma/PostgreSQL compatibility and migration readiness

### Compatibility findings

- Prisma CLI/Client are pinned at 7.10.1. The active generator is `prisma-client`, output `src/generated/prisma`, ESM. The one datasource is PostgreSQL; the schema root is `prisma/`.
- PostgreSQL native UUID maps to Prisma `String @db.Uuid`; Prisma 7 supports UUIDv7 generation. Prisma `uuid(7)` is Prisma-side generation, not a database default. PostgreSQL 18 has native `uuidv7()`; the DB-side `dbgenerated("uuidv7()")` approach is the recommendation if every writer must share one default. Validate exact emitted SQL when a safe target is available.
- Prisma v7 partial-index authoring is a preview route. Do not enable `partialIndexes` automatically. Prefer reviewed custom SQL for the approved partial unique invariants unless exact installed-version support is validated and its stability/migration implications are recorded; verify catalog state either way.
- Prisma ORM v7 does not provide schema-language CHECK authoring. The proposed row CHECKs therefore require reviewed SQL in migrations and separate actual PostgreSQL catalog verification.
- Ordinary `@id`, `@unique`, `@@unique`, `@@index`, mappings, native types, relations, and explicit referential actions are within Prisma's relational schema patterns. Avoid unsupported PostgreSQL enums; source proposals use text with CHECKs.
- PostgreSQL migration behavior, UUID function availability, time precision, and actual shadow permissions still require validation against the intended local target. No database was connected in this review.

### Required migration content

1. Create exactly the eight tables and the explicit PK/FK/unique constraints described above.
2. Use native UUID columns and the approved UUIDv7 default authority.
3. Add reviewed CHECK SQL for all local durable invariants. No table/seed records are inserted.
4. Add the required partial uniques and justifiable lookup indexes; don't add speculative status or last-login indexes.
5. Use explicit RESTRICT referential actions and snake_case mappings.
6. Manually verify check constraints and generated UUID default in PostgreSQL catalogs because Prisma schema coverage is incomplete.

### Recommended creation order

1. `users`.
2. `branches`, `user_identifiers`, `user_credentials`, `roles`, `permissions` (each depends only on `users` or none).
3. `role_permissions`, `user_role_assignments` (depend on the previous tables; their User actor FKs and Branch scope are available).

Prisma Migrate may emit FKs as later `ALTER TABLE` statements, but the dependency order above is clear and replayable. No prior migration exists in the repository. No baseline or drift reconciliation may be attempted without first checking the actual local DB contents.

### Deferred models and blockers

Deferred: UserSession, RefreshToken, EmailVerificationToken, PhoneVerificationChallenge, PasswordResetToken, MFA, consent/legal-document tables, EmployeeProfile, EmployeeBranchAssignment, SecurityEvent/AuditEvent, CustomerProfile, and all other business entities. Add them only in their approved phases. They are not silently represented by placeholders.

Remaining blockers: owner approval of the schema and OQ-dependent fields; name/consent handling before registration; exact lifecycle/approval checks; safe development target and current-state inspection; separate disposable shadow database; review of generated SQL; later build/lint/tests and clean replay against an isolated test DB.

## 14. Owner approval record and residual checklist

**Owner recommendation status:** APPROVED for FS-001–FS-018 within the exact scope and conditions documented in [foundation-schema-owner-approval.md](foundation-schema-owner-approval.md). The owner-provided Phase 5.6.1 instructions say no recommendations were rejected and provide no additional comments. No owner name or signature is fabricated. Workspace record date: 2026-12-24.

- [x] Record approval of exactly eight foundation model recommendations and exclusions.
- [x] Record all FS-001–FS-018 recommendations and qualifications.
- [x] Record conditional UUID/PostgreSQL direction, timestamp strategy, security scope and isolated environment strategy.
- [ ] Resolve the remaining field/status/default/constraint/compatibility details in [foundation-schema-remaining-decisions.md](foundation-schema-remaining-decisions.md).
- [ ] Verify each environment target before any separately authorized migration operation.
- [ ] Decide separately whether to accept ADR-025 as a whole. This is not required to acknowledge the scoped foundation decision and remains undecided.

No executable Prisma model, schema change, migration, database connection, database record, seed, Docker operation, or Git/GitHub action is authorized by this package.
