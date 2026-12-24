# Foundation database schema approval package

> **Purpose:** project-owner review before Phase 5.6.2 implementation. This package records recommendations and existing proposals. It does not approve them, change any ADR status, create Prisma models, or authorize a database command. All owner approval boxes below are intentionally unchecked.

## 1. Executive summary

The recommended first schema contains exactly eight models: `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, and `Branch`. This is a dependency-complete set for the proposed foreign keys in these eight models. No additional table is required to make those references valid.

`UserIdentifier` and `Branch` are essential dependencies, even though earlier Phase 5.6 candidate lists did not consistently include `UserIdentifier`. The identity design in ADR-003 and the Phase 4.2 ERD already introduce it. `UserRoleAssignment.branch_id` and `Branch.archived_by_user_id` require `Branch`.

This set is a foundation schema, not a working authentication or authorization system. It does not include sessions, recovery proofs, MFA, legal consent, customer/employee profiles, employee-to-branch membership, security-event storage, role seeds, permission seeds, APIs, or services. The absence of `full_name` from `User`, `UserIdentifier`, and the Phase 4.3 `CustomerProfile` proposal is a documented requirements-to-model gap: FR-ID-001 is `DESIGN_DERIVED` and its destination must be resolved before implementing registration, but it does not require a ninth table for this foundation migration.

The eight models remain proposals. **There are 18 unresolved package decisions: 15 block schema approval, FS-018 blocks migration operations, and FS-002/FS-010 do not block this empty-table migration.** No seed rows are proposed.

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

ADR-003 explicitly says no identity policy or schema is approved. ADR-004 says no branch policy or schema is approved. ADR-025 is proposed and has no approval record. The canonical registry labels the entities `PROPOSED`; the owner checklist is unchecked. Dynamic RBAC, field types/lengths/defaults, lifecycle values, indexes, and relationship policies below are recommendations until accepted.

## 3. Recommended initial model set

| Model / table | Owner and required relations | Security/lifecycle boundary | Current approval status | Source specification |
| --- | --- | --- | --- | --- |
| `User` / `users` (ENT-001) | Identity root; referenced by identifiers, credential, role/grant actors, and branch archive actor. | Principal status; no email/phone/password on row; anonymization is policy controlled. | **PROPOSED** | [Identity schema](../identity-authorization/identity-schema.md) |
| `UserIdentifier` / `user_identifiers` (ENT-002) | Identity; required `user_id` → User. | PII/login value; never logged; retire rather than delete where history is referenced. | **PROPOSED** | [Identity schema](../identity-authorization/identity-schema.md) |
| `UserCredential` / `user_credentials` (ENT-003) | Identity; required unique `user_id` → User; row optional for a User. | Critical verifier; never plaintext, returned, logged, or indexed by hash. | **PROPOSED** | [Credential schema](../identity-authorization/credentials-schema.md) |
| `Role` / `roles` (ENT-011) | Identity; optional self-reference and creator → User; parent of permissions/assignments. | Protected roles are not modified by ordinary operations; archive when referenced. | **PROPOSED** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `Permission` / `permissions` (ENT-012) | Identity; parent of role-permission grants. | Backend-controlled catalogue; deprecate, do not delete referenced definitions. | **PROPOSED** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `RolePermission` / `role_permissions` (ENT-013) | Identity; required Role and Permission; optional grant/approval actor FKs → User. | Retain grant/revoke evidence; regrant with a new row. | **PROPOSED** | [Roles and permissions](../identity-authorization/roles-permissions-schema.md) |
| `UserRoleAssignment` / `user_role_assignments` (ENT-014) | Identity; required User and Role; optional Branch by scope; optional actor FKs → User. | Access-grant history; direct self-grant denied under proposed policy; preserve revoked/expired rows. | **PROPOSED** | [Scoped authorization](../identity-authorization/scoped-authorization-schema.md) |
| `Branch` / `branches` (ENT-028) | Organization; optional archive actor → User; target of branch assignment FK. | Public contact/location facts; archive and preserve referencing history. | **PROPOSED** | [Branch schema](../customers-employees-branches/branch-schema.md) |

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

The scalar mappings below follow Prisma ORM 7 conventions: UUID is represented by Prisma `String` with PostgreSQL `uuid`; bounded strings use `String` with `@db.VarChar(n)`/`@db.Char(n)`; `integer` uses `Int`; `smallint` uses `Int @db.SmallInt`; timestamps use `DateTime` with an explicit PostgreSQL `timestamptz` native type; coordinates use `Decimal @db.Decimal(9, 6)`. Timestamp precision is not supplied by the source design and remains a decision. A precision of 3 is recommended to align with JavaScript `Date` millisecond precision, but is not approved.

Every Prisma model and field should map explicitly to its snake_case table/column. The recommendations in the default column are not approved schema. A UUIDv7 database default is recommended in FS-007; source dictionaries currently say only “UUIDv7 candidate.”

### `User` → `users`

Purpose: stable Identity principal; not a customer or employee profile. No email, phone, full name, password hash, branch, or single role field is proposed here.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Immutable principal key. |
| `accountStatus` | `account_status` | `String @db.Text` / `text` | Required; no default. Candidate: `PENDING_ACTIVATION`, `ACTIVE`, `SUSPENDED`, `DEACTIVATED`, `ANONYMIZED`. | Account lifecycle state. |
| `preferredLanguage` | `preferred_language` | `String @db.VarChar(2)` / `varchar(2)` | Required; caller supplied, no default. | `en` or `ar` in the current proposal. |
| `authorizationVersion` | `authorization_version` | `Int @db.Integer` / `integer` | Required; proposed default `1`. | Cache/token invalidation counter; affected assignments/role-permission changes must bump users transactionally in future services. |
| `lastSuccessfulLoginAt` | `last_successful_login_at` | `DateTime` / `timestamptz` (precision TBD) | Optional; no default. | Last successful authentication instant; failures do not update it. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed, exact default authority/precision not approved. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz` (precision TBD) | Required; update authority/default TBD. | UTC last mutable account change. |

### `UserIdentifier` → `user_identifiers`

Purpose: exact email/phone value linked to a principal, with verification and change history. This model is introduced in ADR-003. It is the proposed sole source of login/contact email and phone values; these values should not be duplicated on `User` or `CustomerProfile`.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Identifier-row key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required FK → `users.id`. | Owning principal. |
| `identifierKind` | `identifier_kind` | `String @db.Text` / `text` | Required; no default. Candidate `EMAIL` or `PHONE`. | Identifier type. |
| `canonicalValue` | `canonical_value` | `String @db.Text` / `text` | Required; no default. | Normalized uniqueness/login lookup value; sensitive and never logged. |
| `displayValue` | `display_value` | `String @db.Text` / `text` | Optional; no default. | User-facing form if needed; source says it may be minimized/omitted, so retaining the field needs owner confirmation. |
| `loginEnabled` | `login_enabled` | `Boolean` / `boolean` | Required; proposed default `false`. | Whether lookup may authenticate; enable only under approved uniqueness/verification policy. |
| `isPrimary` | `is_primary` | `Boolean` / `boolean` | Required; proposed default `false`. | Preferred contact of this kind; does not imply login or verification. |
| `verificationState` | `verification_state` | `String @db.Text` / `text` | Required; no default. Candidate `UNVERIFIED`, `VERIFIED`, `REJECTED`. | Current verification state. |
| `verifiedAt` | `verified_at` | `DateTime` / `timestamptz` (precision TBD) | Optional; no default. | Verification instant. |
| `identifierRevision` | `identifier_revision` | `Int @db.Integer` / `integer` | Required; proposed default `1`; positive. | Revision for the rare in-place change; preferred flow creates a new identifier row. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | UTC creation instant. |
| `retiredAt` | `retired_at` | `DateTime` / `timestamptz` (precision TBD) | Optional; no default. | Retires an old identifier while retaining evidence/history. |

### `UserCredential` → `user_credentials`

Purpose: optional one-to-one local password verifier. Never store plaintext, password confirmation, reset links, or recoverable passwords.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Credential-row key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required UNIQUE FK → `users.id`. | Enforces at most one local password credential per User. |
| `passwordHash` | `password_hash` | `String @db.Text` / `text` | Required; no default. | Self-describing reviewed password verifier; never returned or logged. |
| `hashFormatVersion` | `hash_format_version` | `Int @db.SmallInt` / `smallint` | Required; proposed default `1`; positive. | Application interpretation/upgrade marker, not algorithm ID replacement. |
| `credentialVersion` | `credential_version` | `Int @db.Integer` / `integer` | Required; proposed default `1`; positive. | Increment on reset/change/revocation if used to invalidate authenticated state. |
| `passwordChangedAt` | `password_changed_at` | `DateTime` / `timestamptz` (precision TBD) | Required when row is created; no default specified. | Latest successful set/change event. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz` (precision TBD) | Required; update authority/default TBD. | UTC verifier/format update instant. |

### `Role` → `roles`

Purpose: stable named bundle of permissions. Roles are assigned through `UserRoleAssignment`; they are not one role enum on User.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Role key. |
| `roleCode` | `role_code` | `String @db.VarChar(80)` / `varchar(80)` | Required UNIQUE; no default. | Stable lowercase machine code; exact catalogue not approved. |
| `displayNameEn` | `display_name_en` | `String @db.VarChar(120)` / `varchar(120)` | Required; no default. | English operator label. |
| `displayNameAr` | `display_name_ar` | `String? @db.VarChar(120)` / `varchar(120)` | Optional; no default. | Arabic operator label. |
| `descriptionEn` | `description_en` | `String? @db.Text` / `text` | Optional; no default. | English purpose/guardrail. |
| `descriptionAr` | `description_ar` | `String? @db.Text` / `text` | Optional; no default. | Arabic description. |
| `isSystem` | `is_system` | `Boolean` / `boolean` | Required; proposed default `false`. | Definition controlled by backend releases. |
| `isProtected` | `is_protected` | `Boolean` / `boolean` | Required; proposed default `false`. | Ordinary admin operations must not modify/delete protected role. Flag alone is not security enforcement. |
| `roleStatus` | `role_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `ARCHIVED`. | Role lifecycle. |
| `scopePolicy` | `scope_policy` | `String @db.Text` / `text` | Required; no default. Candidate `BUSINESS_ONLY`, `BRANCH_ONLY`, `BUSINESS_OR_BRANCH`. | Allowed assignment scope; cross-row check against assignment is application logic. |
| `basedOnRoleId` | `based_on_role_id` | `String? @db.Uuid` / `uuid` | Optional self-FK; no default. | Clone provenance, not live inheritance. |
| `createdByUserId` | `created_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Creator; null only for approved system provisioning. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz` (precision TBD) | Required; update authority/default TBD. | UTC descriptive/status update instant. |
| `archivedAt` | `archived_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Archive time. |

### `Permission` → `permissions`

Purpose: backend-owned authorization capability catalogue. Admins may assign defined capabilities to roles but should not invent arbitrary permission codes.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Permission key. |
| `permissionCode` | `permission_code` | `String @db.VarChar(160)` / `varchar(160)` | Required UNIQUE; no default. | Stable `resource.action` code; examples are not approved catalogue. |
| `resourceCode` | `resource_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Code prefix/resource. |
| `actionCode` | `action_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Code suffix/action. |
| `groupCode` | `group_code` | `String @db.VarChar(80)` / `varchar(80)` | Required; no default. | Backend-defined catalogue group. |
| `descriptionEn` | `description_en` | `String @db.Text` / `text` | Required; no default. | English curator explanation. |
| `descriptionAr` | `description_ar` | `String? @db.Text` / `text` | Optional; no default. | Arabic curator explanation. |
| `permissionStatus` | `permission_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `DEPRECATED`. | Deprecate rather than delete referenced codes. |
| `isProtected` | `is_protected` | `Boolean` / `boolean` | Required; proposed default `true`. | Definition changes only through controlled release/catalogue sync. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | UTC catalogue addition instant. |
| `deprecatedAt` | `deprecated_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Retirement instant. |

### `RolePermission` → `role_permissions`

Purpose: explicit role-to-permission grant history. A revoked pair remains and a later re-grant is a new row.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Grant-history key. |
| `roleId` | `role_id` | `String @db.Uuid` / `uuid` | Required FK → `roles.id`. | Role receiving capability. |
| `permissionId` | `permission_id` | `String @db.Uuid` / `uuid` | Required FK → `permissions.id`. | Backend-defined capability. |
| `grantStatus` | `grant_status` | `String @db.Text` / `text` | Required; no default. Candidate `ACTIVE` or `REVOKED`. | Grant lifecycle. |
| `grantedAt` | `granted_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | Grant instant. |
| `grantedByUserId` | `granted_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; null only for controlled system provisioning. | Grant actor. |
| `approvedByUserId` | `approved_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Separate approver if selected policy requires one. |
| `approvedAt` | `approved_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Approval instant. |
| `revokedAt` | `revoked_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Revocation instant. |
| `reasonCode` | `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | Optional; no default. | Allowlisted reason for high-risk changes. |

### `UserRoleAssignment` → `user_role_assignments`

Purpose: history-bearing grant of one role to one user at business or branch scope.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Assignment-history key. |
| `userId` | `user_id` | `String @db.Uuid` / `uuid` | Required FK → `users.id`. | Assigned principal. |
| `roleId` | `role_id` | `String @db.Uuid` / `uuid` | Required FK → `roles.id`. | Assigned role. |
| `scopeType` | `scope_type` | `String @db.Text` / `text` | Required; no default. Candidate `BUSINESS` or `BRANCH`. | Business-wide or one branch. |
| `branchId` | `branch_id` | `String? @db.Uuid` / `uuid` | Optional FK → `branches.id`; required iff `scopeType=BRANCH`. | Branch scope; null iff BUSINESS. |
| `assignmentStatus` | `assignment_status` | `String @db.Text` / `text` | Required; no default. Candidate `PENDING_APPROVAL`, `ACTIVE`, `REVOKED`, `EXPIRED`, `DENIED`. | Grant lifecycle. |
| `effectiveAt` | `effective_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional until approval; no default. | Start instant. |
| `expiresAt` | `expires_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; null means no scheduled end in current proposal. | End instant. |
| `assignedByUserId` | `assigned_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; null only for controlled bootstrap/system work. | Grant initiator. |
| `approvedByUserId` | `approved_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Separate approver when policy requires. |
| `approvedAt` | `approved_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Approval instant. |
| `revokedByUserId` | `revoked_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Revoking actor. |
| `revokedAt` | `revoked_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Revocation instant. |
| `reasonCode` | `reason_code` | `String? @db.VarChar(80)` / `varchar(80)` | Optional; no default. | Bounded reason; sensitive grants should require one if policy approves. |
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; database default proposed. | Request/grant row creation instant. |

### `Branch` → `branches`

Purpose: operational location inside the single approved business. It is not a tenant, business entity, or subscription boundary.

| Prisma field | PostgreSQL column | Prisma type / PostgreSQL native type | Nullability and current proposed default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `String @db.Uuid` / `uuid` | Required PK; UUIDv7 candidate, generator TBD. | Stable branch key. |
| `branchCode` | `branch_code` | `String @db.VarChar(32)` / `varchar(32)` | Required UNIQUE; no default; normalized and never reused after archive. | Stable internal code. |
| `nameEn` | `name_en` | `String @db.VarChar(140)` / `varchar(140)` | Required; no default. | English branch name. |
| `nameAr` | `name_ar` | `String? @db.VarChar(140)` / `varchar(140)` | Optional; no default. | Arabic branch name. |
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
| `createdAt` | `created_at` | `DateTime` / `timestamptz` (precision TBD) | Required; source specifies no default. | UTC creation instant. |
| `updatedAt` | `updated_at` | `DateTime` / `timestamptz` (precision TBD) | Required; update authority/default TBD. | UTC last update instant. |
| `archivedAt` | `archived_at` | `DateTime?` / `timestamptz` (precision TBD) | Optional; no default. | Archive instant. |
| `archivedByUserId` | `archived_by_user_id` | `String? @db.Uuid` / `uuid` | Optional FK → `users.id`; no default. | Archiving actor. |

### Field-definition gaps and contradictions

- FR-ID-001 says a registration screen collects full name, email, phone, password, confirmation, and policy acceptance. `UserIdentifier` owns email/phone and `UserCredential` owns the verifier, but none of the eight models has `full_name`. Phase 4.3 `CustomerProfile` also omits it. Recommendation: keep names out of the foundation `User`, decide a Customer-owned field before registration work, and do not silently add it here.
- FR-ID-001's Terms/Privacy acceptance is not represented by the eight models. Because OQ-ID-005 is open, recommend deferring `UserConsent` and its document/version dependencies until legal/product review; registration cannot be fully implemented until then.
- Source material marks several values/defaults as candidates or `TBD`: UUID generator, timestamp precision, `updated_at` authority, branch timestamp defaults, status transition rules, identifier verification gates, role catalogue, approval fields, and retention/anonymization. They are shown as such above.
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
| `users` | `ck_users_account_status` | `account_status` is one of the owner-approved candidate lifecycle values. |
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
- **Password policy:** recommend Argon2id with self-describing cost data and benchmarked target parameters. The 12–128 bound in Phase 4.2 is an example only. OQ-ID-006 requires owner/security approval of length, normalization, compromised-password check, throttling/lockout, MFA and credential reset consequences.
- **Sessions and rotation:** Session and token models are deferred. The `credential_version` field can support future invalidation, but exact session expiry, refresh rotation, replay and revocation policy remains OQ-ID-004/007 and is not schema behavior in this migration.
- **Deletion/anonymization:** RESTRICT protects FKs. Recommend transition User to an approved terminal/anonymized state and retire identifiers; do not cascade-delete role, credential, identifier or grant history. Actual redaction, retention periods, and legal holds require OQ-DATA-001 and OQ-AUD-001.
- **UUID:** all PKs and FKs use PostgreSQL native `uuid`. Prisma 7.10.1 supports UUIDv7 client-side generation. Recommended writer-independent behavior is PostgreSQL 18's `uuidv7()` database default, because any non-Prisma insert then receives the same strategy. If the owner chooses Prisma-side `uuid(7)` instead, every other writer must supply an ID. Neither generator is approved yet.
- **Timestamps:** use `timestamptz` and exchange UTC instants; don't store a presumed local zone in timestamp values. Recommend millisecond precision (3) for JavaScript Date compatibility, pending owner approval. Recommend database `CURRENT_TIMESTAMP` defaults for `created_at`; source explicitly leaves `updated_at` authority open. A practical initial choice is DB default on create plus Prisma-managed `@updatedAt`, with every non-Prisma writer required to set it. A DB trigger is an alternative if all writers must be covered and must be separately reviewed.
- **Separation of DB/service rules:** CHECK/UNIQUE/FK should enforce local row shape, durable lookup uniqueness, and referential integrity. Password verification/hash upgrades, rate limits, login gates, credential/session revocation, authorization checks, status transitions, and audit emission belong to future application use cases.

## 9. RBAC decisions

### Proposed database shape

Use dynamic Role and Permission tables, explicit RolePermission grant history, and history-bearing UserRoleAssignment. A User may have multiple active role assignments when scope/policy permits. BUSINESS scope has no `branch_id`; BRANCH scope references exactly one existing Branch. Role `scope_policy` is one of the three candidate values in the field table. No guest role, tenant ID, or single hardcoded role enum.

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

The Phase 4.3 proposal marks `id`, `branch_code`, `name_en`, `country_code`, `city`, `address_line_1`, `time_zone`, `branch_status`, `created_at`, and `updated_at` required. Other proposed fields are nullable. The business still must confirm the required information for creating a real branch.

Recommendation for the initial model is to preserve the Phase 4.3 field list instead of inventing a reduced Branch contract. Optional descriptions, contact details, administrative area, district, address line 2, and coordinates may be deferred only if the owner intentionally narrows the entity before migration; any later addition then needs a follow-up migration. Required public location fields and IANA timezone remain part of the proposed Branch definition. `name_ar` is optional; `name_en` is required. The field-level requirements table above is the exact proposed definition.

### Branch lifecycle and relationships

- Keep `branch_code` unique, normalized, and non-reusable after archival.
- Proposed status values are `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, and terminal `ARCHIVED`. `ACTIVE` does not mean “open now.” Do not add `is_open`.
- Recommend archive instead of DELETE. All history and scope FKs use RESTRICT. Exact transition permissions, emergency closure behavior, archive actor requirement, and status/archive timestamp pairing need owner approval.
- Validate time-zone names against the deployed IANA database at the write boundary; a varchar CHECK alone cannot guarantee an installed/valid zone. Do not hardcode Cairo as a universal default.
- No tenant/business ID, BranchSetting, schedule, delivery zone, capacity, pricing, inventory, or branch API is included.
- Branch is required for branch-scoped UserRoleAssignment and optional archive-actor attribution. Branch operating hours and employee membership are separate future entities and not FK dependencies of the listed tables.

## 11. ADR-025 review

| Item | Review |
| --- | --- |
| Title | **ADR 025: Consolidated database design baseline**. |
| Current status | Proposed for owner review; not approved. Approval record says no owner approval is recorded. Do not change it to Accepted. |
| Problem | Phase 4 design proposals have gaps and unresolved OQs; a common review baseline is needed before platform/schema work. |
| Proposed decision | Use Phase 4.12 review as a navigation baseline; treat 327 entities and 580 relationship assertions as design candidates/evidence rather than approved tables/FKs; preserve source OQs and status; proceed with bounded Phase 5 infrastructure only after separate authorization. |
| Alternatives | Do not migrate all dictionary rows; do not replace source docs with an invented schema; do not close OQs based on recommendations. |
| Consequences | Coherent review traceability, but field types/defaults/actions remain incomplete; platform/owner decisions gate each executable model; no broad schema mandate. |
| Models affected here | `User`, `UserIdentifier`, `UserCredential`, `Role`, `Permission`, `RolePermission`, `UserRoleAssignment`, `Branch`; proposed dependencies, not approved production tables. |
| Required dependencies | `UserIdentifier` for exact email/phone; `User` for all actor/identity FKs; `Branch` for branch scope and archive actor; `Role`/`Permission` for explicit join; no additional table for these listed FKs. |
| Unresolved | Owner's exact model/field approval, relevant identity/RBAC/branch lifecycle decisions, UUID/timestamp strategy, constraint realization, and verified migration/shadow target. |

### Exact ADR/owner decisions requested

1. Accept, amend, or reject ADR-025 in a separate approval record; this package does not perform that action.
2. Approve or amend the exact eight-model initial set and its field-level specification in §4.
3. Decide any requested scope change, especially `UserCredential` inclusion, registration full-name destination, versioned consent models, or employee branch-membership tables.
4. Approve the identifier strategy, lifecycle/status sets, uniqueness/verification gates, branch scope, retention/FK policy, UUID/timestamp generation, and database constraints listed below.
5. Keep unrelated pricing, inventory, finance, marketing and other Phase 4 questions open; they are not dependencies of this initial schema.

## 12. Consolidated unresolved decision register

The `FS-*` IDs are local to this approval package. They do not replace or close source OQs. “Blocks schema” means the recommended schema is not ready for implementation. “Blocks migration operations” means a safely generated/applied migration cannot proceed with the current target state.

| Decision ID | Title; affected models/fields | Existing proposal | Recommendation | Alternatives / implications | Blocks? | Approval status |
| --- | --- | --- | --- | --- | --- | --- |
| FS-001 | Foundation scope/dependencies; all models | Eight candidates, all PROPOSED; exact set not approved. | Approve exactly the eight models in §3; no extra tables; defer employees, sessions, consent, audit events, and seeds. | Add only if owner confirms a real FK or DB invariant dependency. Wider scope adds business-policy and migration surface. | **Yes — schema.** | Owner decision required. |
| FS-002 | Contact ownership and registration name; `User`, `UserIdentifier`, future `CustomerProfile` | Email/phone on UserIdentifier; no full name in these models or Phase 4.3 CustomerProfile. FR-ID-001 is DESIGN_DERIVED. | Keep email/phone solely on UserIdentifier; keep name out of foundation User; decide name destination before Phase 6 registration. | Add a field to a domain profile later or amend profile design; duplicating email/phone creates competing sources of truth. | **No — initial empty-table migration; yes for registration.** | Owner decision required. |
| FS-003 | Identifier normalization, uniqueness, primary and retirement; `UserIdentifier` | Canonical email/phone; login-only active partial unique; one active primary per user/kind. | Canonicalize email case-insensitively, phone as E.164; active login values unique; phone may be shared only when contact-only; insert-new/verify/retire on change. | Single email/phone columns on User are simpler but lose revisions/proof binding. PII backups/logging and reuse require privacy policy. | **Yes — schema.** | Owner decision required (OQ-ID-002/005, DATA-001). |
| FS-004 | Email/phone verification and login gates; `UserIdentifier` | Verification states exist; exact gates are open. | Require verified email for recovery and protected account changes; keep sign-in gate open for owner choice; phone login stays off until verified/shared-number policy is approved. | Requiring verification before all sign-in is stricter; phone login creates account-resolution and uniqueness risks. | **Yes — schema semantics.** | Owner decision required (OQ-ID-001/002). |
| FS-005 | User lifecycle and anonymization; `User.accountStatus`, identifier relations | Candidate statuses: PENDING_ACTIVATION, ACTIVE, SUSPENDED, DEACTIVATED, ANONYMIZED. | Approve the candidate set; apply transition state machine in future application services; never cascade-delete history; define anonymization/retention separately. | Hard deletion has retention, linkage and audit consequences. No transition graph is documented today. | **Yes — schema.** | Owner/security/privacy decision required (OQ-ID-006/007, DATA-001, AUD-001). |
| FS-006 | Credential inclusion and password storage; `UserCredential` | Optional one-to-one hash row; Argon2id/12–128 are proposals. | Include optional row; verifier only; Argon2id with benchmarked parameters; approve length, normalization, throttling/lockout, compromise checks, credential reset effects. | Delay credential model until authentication design; storing hash on User has weaker access/lifecycle isolation. | **Yes — schema/credential policy.** | Owner/security decision required (OQ-ID-006/007). |
| FS-007 | Identifier version and generator authority; every `id` | Native UUID proposed; UUIDv7 candidate, generator not selected. | Use native PostgreSQL uuid and DB default `uuidv7()` on PostgreSQL 18.7 for writer-independent generation. | Prisma-side `uuid(7)` is supported, but non-Prisma writers must provide an ID. UUIDv4 is not a silent fallback. DB function exposes approximate creation time. | **Yes — schema.** | Owner/platform decision required. |
| FS-008 | Timestamp precision/default/update authority; all timestamp fields | UTC `timestamptz`; precision/defaults partly TBD. | Recommend precision 3; DB default `CURRENT_TIMESTAMP` for created_at; Prisma `@updatedAt` plus DB insert default for updated_at if Prisma is sole writer. | DB trigger covers all writers but adds SQL and maintenance. Precision 6 may exceed JS Date millisecond fidelity. | **Yes — schema.** | Owner/platform decision required. |
| FS-009 | Dynamic RBAC shape/system/custom roles; `Role`, `Permission`, `RolePermission`, assignments | Dynamic RBAC proposed; single role enum rejected by Phase 5.6 scope. | Approve explicit tables, protected system catalogue, custom-role policy, multiple assignments and no Guest role; create empty tables now. | Fixed enum/single role is smaller but conflicts with the proposed permissions model and Phase 5.6 requirement. | **Yes — schema architecture.** | Owner/security decision required (OQ-ORG-004). |
| FS-010 | Initial role and permission code catalogue; `roleCode`, `permissionCode`, descriptions | Examples exist, no initial set is approved. | Defer exact codes, labels and bundles to reviewed RBAC catalogue/seed work; no seed records in Phase 5.6. | Approving a catalogue now expands into permissions and admin workflows; no rows are needed to create tables. | **No — empty-table migration.** | Deferred, not an approval request for this migration. |
| FS-011 | RolePermission grant/revoke and approval; status, actor, approver, reason/time | History row, active pair unique, independent approver when required. | Retain history; only one ACTIVE role/permission pair; permit regrant via new row; require a second approver only for owner-defined high-risk cases. | Always-required approval adds friction; no approval can weaken separation of duties; actor/approval retention is an audit concern. | **Yes — schema.** | Owner/security decision required (OQ-ORG-004, AUD-001/002). |
| FS-012 | Assignment scope and branch membership; `scopeType`, `branchId`, `scopePolicy` | BUSINESS or BRANCH, with Branch FK and scope/NULL check; membership may be cross-domain. | Approve multiple grants and branch scope; require Branch when scope is BRANCH; enforce role policy and employee branch membership in a later owning transaction. | Adding EmployeeProfile/EmployeeBranchAssignment makes membership a persistence invariant but expands migration; no extra entity is otherwise needed for FK completeness. | **Yes — schema/authorization contract.** | Owner decision required (OQ-ORG-003/004). |
| FS-013 | Assignment states, uniqueness, approvals and self-escalation; assignment status/effective/expiry/actors | Proposed states and separate business/branch partial uniques; approval process undefined. | Approve state set; preserve revoked/expired history; unique active pair by exact scope; direct self-grant prohibited; define active approval/time and reason/approver rules. | Single-step grants are simpler; two-person approval improves high-risk control but needs workflow and audit ownership. | **Yes — schema.** | Owner/security decision required (OQ-ORG-003/004, ADM-001, AUD-002). |
| FS-014 | Branch identity and required fields; `branchCode`, names, country/address/timezone | Phase 4.3 has one detailed proposed field list; requiredness and code rules not owner-approved. | Keep the complete listed Branch shape; required fields follow §4; unique normalized non-reused code; no tenant ID. | Defer selected nullable fields only by approving a narrower entity now and scheduling follow-up migration. Address details and timezone affect operations. | **Yes — schema.** | Owner decision required (FR-ORG-002, OQ-ADM-001/DATA-001). |
| FS-015 | Branch lifecycle, archive, timezone validity; `branchStatus`, `archivedAt`, `archivedByUserId`, `timeZone` | Candidate statuses, IANA zone and archive lifecycle; transitions/pairing open. | Keep candidate states and archive instead of delete; validate IANA timezone on writes; define status/archive/actor consistency and transition authority. | Removing TEMPORARILY_CLOSED or changing archival behavior changes CHECKs and later APIs. No default timezone should be inferred. | **Yes — schema.** | Owner decision required (OQ-ORG-004, ADM-001, DATA-001, AUD-001/002). |
| FS-016 | FKs, deletion, retention and historical evidence; all FKs and identifier/grant history | RESTRICT is generally proposed; retention/anonymization is open. | Explicit `ON DELETE RESTRICT ON UPDATE RESTRICT`; archive/deprecate/revoke/retire instead of deleting. Approve redaction/retention process separately. | SET NULL loses actor identity; CASCADE erases evidence; actual retention periods need legal/privacy input. | **Yes — schema.** | Owner/privacy/security decision required (DATA-001, AUD-001). |
| FS-017 | Constraints, indexes, naming/custom SQL; all models | Unique/partial/check candidates are documented; exact names and Prisma representation need version review. | Use Prisma 7.10.1 `partialIndexes` preview for partial uniques; use reviewed SQL for CHECKs; explicitly name objects and verify PostgreSQL catalogs. | Raw SQL for all indexes is possible but less schema-visible; removing partial indexes permits duplicate active state. CHECKs cannot be omitted in favor of application validation alone. | **Yes — schema/migration SQL.** | Owner/technical decision required. |
| FS-018 | Development and shadow database target; migration workflow | No local env URL, verified dev target, existing DB state, or isolated shadow target is available. | Before `migrate dev --create-only`, verify the exact local development DB, existing contents/history, a separate disposable shadow DB, and permissions; never use test or production as shadow. | Could use an approved isolated disposable test DB for replay, but not a production or unknown remote target. | **Yes — migration operations.** | Operational safety verification pending. |

## 13. Prisma/PostgreSQL compatibility and migration readiness

### Compatibility findings

- Prisma CLI/Client are pinned at 7.10.1. The active generator is `prisma-client`, output `src/generated/prisma`, ESM. The one datasource is PostgreSQL; the schema root is `prisma/`.
- PostgreSQL native UUID maps to Prisma `String @db.Uuid`; Prisma 7 supports UUIDv7 generation. Prisma `uuid(7)` is Prisma-side generation, not a database default. PostgreSQL 18 has native `uuidv7()`; the DB-side `dbgenerated("uuidv7()")` approach is the recommendation if every writer must share one default. Validate exact emitted SQL when a safe target is available.
- Prisma ORM v7.4 introduced partial index support behind `previewFeatures = ["partialIndexes"]`; 7.10.1 is later in the v7 line. The simple predicates proposed here can use schema `where` clauses when validated with the installed CLI. If the preview is rejected or predicates cannot be represented, keep explicit custom SQL and a catalog check.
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

## 14. Owner approval checklist

All boxes remain unchecked. Mark only after the owner gives explicit evidence and update the source ADR/OQs with the exact decision and date.

- [ ] Accept, amend, or reject ADR-025; record owner and date separately.
- [ ] Approve exactly the eight models listed in §3 and the deferrals/dependency boundary.
- [ ] Approve every field, nullability, default, type, precision, relation, index, CHECK, and lifecycle in §§4–6, or record exact amendments.
- [ ] Approve UserIdentifier as the sole email/phone authority, canonicalization, login uniqueness, primary identifier, verification gates, change, retirement, and reuse rules.
- [ ] Approve the User lifecycle/status set, transition policy, account deactivation, anonymization, and retention boundaries.
- [ ] Approve optional UserCredential, the hash algorithm/parameters review, password policy, lockout/throttle, and reset/version behavior.
- [ ] Approve UUIDv7 and database-side `uuidv7()` default (or record the chosen generation authority for every writer).
- [ ] Approve timestamp precision/default/update ownership.
- [ ] Approve dynamic RBAC tables, system/custom role policy, the no-Guest-role boundary, and deferred role/permission seeds.
- [ ] Approve RolePermission audit/approval/revocation policy and UserRoleAssignment scope/status/uniqueness/self-grant behavior.
- [ ] Approve Branch fields, code normalization/reuse, status/archive lifecycle, timezone validation, and no-tenant boundary.
- [ ] Approve RESTRICT referential actions, historical preservation, and the future retention/anonymization procedure.
- [ ] Acknowledge FS-002 registration name/consent gaps for resolution before Phase 6, without expanding this migration unless intended.

### Explicit owner approval record

**Status:** Pending — no approval is recorded by this document.

- Owner name/role: ______________________________
- Decision date: ________________________________
- ADR-025 decision (accept/amend/reject): ________
- Foundation schema decision (approve/amend/reject): ________
- Approved model set and version/hash: ___________
- Accepted FS decision IDs: _____________________
- Rejected/deferred FS decision IDs and rationale: __________
- Required amendments/source OQ updates: _________
- Explicit exclusions: __________________________
- Owner approval reference/signature: ____________

Approving this design package does not verify or authorize a database target. Phase 5.6.2 must independently perform the Phase 5.6 target, existing-state, and shadow-database safety checks before generating or applying a migration.

## 15. Completion report

- Documentation reviewed: ADR-025/003/004/001, final review registries/ERDs/readiness/approval/handoff, Phase 4.2 identity and Phase 4.3 branch schemas and OQs, relevant functional requirements/business rules/RBAC proposals, Phase 5.6 verification, current Prisma config/package, and infrastructure records.
- Approval package created: this document; navigation indexes and the roadmap link to it.
- Candidate models: exactly eight—User, UserIdentifier, UserCredential, Role, Permission, RolePermission, UserRoleAssignment, Branch.
- Mandatory dependencies: UserIdentifier for exact contact identity; Branch for branch scope and optional archive actor; User/Role/Permission relations are included. No further table is required for the selected FKs. Employee branch-membership is a deferred cross-domain rule unless the owner explicitly requires it as a database invariant.
- Unresolved package decisions: 18. Schema-approval blockers: 15. Operational migration blocker: FS-018. Non-blocking for the empty-table migration: FS-002 (name destination/registration) and FS-010 (initial catalogue contents).
- Recommended migration scope: eight empty tables, mapped PK/FK/unique/partial/check constraints and justified indexes, no seeds or application endpoints.
- Remaining blockers: owner approval of the exact schema/decisions, resolution of exact row checks/default authorities, and safe target/shadow verification before migration commands.
- Exact owner approval needed: decide ADR-025 separately; accept/amend the eight-model field specification; accept/reject FS-001 through FS-017 individually or by explicit grouped scope; acknowledge FS-002/FS-010 deferrals; later verify FS-018 operational safeguards. All checkboxes above remain unchecked.

## References

- [Prisma ORM v7 indexes and partial indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes)
- [Prisma ORM v7 database feature matrix](https://www.prisma.io/docs/orm/v7/reference/database-features)
- [Prisma ORM v7 native database types](https://www.prisma.io/docs/orm/v7/prisma-migrate/workflows/native-database-types)
- [Prisma ORM v7 shadow database](https://www.prisma.io/docs/orm/v7/prisma-migrate/understanding-prisma-migrate/shadow-database)
- [PostgreSQL 18 UUID type](https://www.postgresql.org/docs/18/datatype-uuid.html)
- [PostgreSQL 18 UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html)
