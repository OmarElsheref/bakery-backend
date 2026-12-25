# Dynamic Roles and Permission Catalogue

> **Phase 5.6.1 overlay:** The owner approved the eight-model foundation scope and dynamic RBAC direction, including Role, Permission, RolePermission history and scoped UserRoleAssignment. This document's sample status values, role catalogue, code catalogue, defaults and exact approval rules remain proposals. Required bilingual fields, timestamp and referential-action changes are governed by the [final foundation specification](../final-review/foundation-schema-final-specification.md).

## Entity: Role → roles

**Purpose / owner:** Stable named bundle of permissions. A user receives a role through a separate scoped UserRoleAssignment; roles are not stored on users as a single role column.

| Column | Prisma field | Type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Role ID. |
| `role_code` | `roleCode` | `varchar(80)` | NOT NULL UNIQUE | Stable lowercase machine code, e.g. proposed super_admin or branch_manager. |
| `display_name_en` | `displayNameEn` | `varchar(120)` | NOT NULL | English dashboard label. |
| `display_name_ar` | `displayNameAr` | `varchar(120)` | NOT NULL | Required Arabic label under FS-014; return via existing bilingual contract, not raw DB rows. |
| `description_en` | `descriptionEn` | `text` | NULL | English purpose/guardrail. |
| `description_ar` | `descriptionAr` | `text` | NULL | Arabic description where supplied. |
| `is_system` | `isSystem` | `boolean` | NOT NULL DEFAULT false | Definition is controlled by backend releases. |
| `is_protected` | `isProtected` | `boolean` | NOT NULL DEFAULT false | UI/API must not modify/delete without privileged process; this flag is not self-enforcing. |
| `role_status` | `roleStatus` | `text` | NOT NULL | ACTIVE or ARCHIVED; check constrained. |
| `scope_policy` | `scopePolicy` | `text` | NOT NULL | Candidate BUSINESS_ONLY, BRANCH_ONLY, or BUSINESS_OR_BRANCH; assignment writes validate the selected scope. |
| `based_on_role_id` | `basedOnRoleId` | `uuid` | NULL self-FK | Optional clone provenance, not a live inheritance link. |
| `created_by_user_id` | `createdByUserId` | `uuid` | NULL FK → users.id | Creator; NULL may represent controlled system provisioning. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; DB default | Creation instant. |
| `updated_at` | `updatedAt` | `timestamptz(3)` | NOT NULL; DB default and trigger | Descriptive/status update time. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Archive time; assignment/history references remain. |

**Keys/actions:** PK id; unique role_code. Self-FK and creator FK use ON DELETE RESTRICT. A role with assignment or permission history is archived, not cascade-deleted.

**Constraints/indexes:** Check role-code format, status/timestamp consistency, scope_policy membership, and candidate rule is_system implies is_protected. This does not by itself protect the row: restrict catalogue writes through DB privileges and application controls. Index role_status only if measured admin listing needs it.

**Protection:** System/protected roles cannot be edited or deleted through ordinary role-management operations. System catalogue changes come through a controlled release. Cloning inserts a new role and copies active RolePermission references transactionally; it does not duplicate Permission rows. Protection against removal of the final valid Super Admin uses the serialized cross-row transaction described in scoped-authorization-schema.md.

**Candidate system codes, not seed data:** super_admin, admin, branch_manager, inventory_manager, purchasing_manager, production_manager, kitchen_staff, order_manager, delivery_agent, customer_support, marketing_manager, accountant, customer. No guest role. Exact initial set, system/custom split, labels, scope, and customer-role treatment remain owner decisions.

**Trace:** FR-ID-004/005, FR-ORG-003; BR-ORG-003, NFR-SEC-001/003; OQ-ORG-003/004, OQ-ADM-001, OQ-AUD-001/002.

## Entity: Permission → permissions

**Purpose / owner:** Backend-defined authorization capability catalogue. Administrators may configure a role's permitted capabilities but may not invent arbitrary permission codes.

| Column | Prisma field | Type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Permission row ID. |
| `permission_code` | `permissionCode` | `varchar(160)` | NOT NULL UNIQUE | Stable resource.action code, e.g. catalog.product.read; examples are not a final catalogue. |
| `resource_code` | `resourceCode` | `varchar(80)` | NOT NULL | Group/filter field; must match the code prefix. |
| `action_code` | `actionCode` | `varchar(80)` | NOT NULL | Action field; must match the code suffix. |
| `group_code` | `groupCode` | `varchar(80)` | NOT NULL | Backend-defined admin catalogue group. |
| `description_en` | `descriptionEn` | `text` | NOT NULL | Explanation for a permission curator. |
| `description_ar` | `descriptionAr` | `text` | NOT NULL | Required Arabic description under FS-014. |
| `permission_status` | `permissionStatus` | `text` | NOT NULL | ACTIVE or DEPRECATED; check constrained. |
| `is_protected` | `isProtected` | `boolean` | NOT NULL DEFAULT true | Definition changes only through controlled release/catalogue synchronization. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; DB default | Catalogue addition time. |
| `deprecated_at` | `deprecatedAt` | `timestamptz` | NULL | Retirement time; keep row for audit/history, deny for new/effective access. |

**Keys/actions:** PK id; permission_code unique. Permission rows referenced by RolePermission are deprecated rather than deleted. Catalogue writes use a release/migration principal; the normal runtime role must not arbitrarily add definitions.

**Constraints/indexes:** Check lowercase resource.action format, prefix/suffix correspondence, status/timestamp consistency, and unique code. Index group_code, permission_status for controlled catalogue listing. No description search index until required.

**Catalogue synchronization:** Permission codes are sourced from backend-controlled policy/release artifacts in a later implementation phase. A reviewed release reconciles missing/stale records. Deprecated rows remain interpretable, but effective authorization filters ACTIVE permissions. Never allow wildcard permission creation in the admin UI.

**Trace:** NFR-SEC-001/003, user-roles.md, permissions-matrix.md; OQ-ORG-004, OQ-AUD-001/002.

## Entity: RolePermission → role_permissions

**Purpose / owner:** Explicit many-to-many grant of one permission to one role, with grant/revoke attribution. A surrogate key and history allow revocation followed by later re-grant without overwriting history.

| Column | Prisma field | Type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Grant-history row. |
| `role_id` | `roleId` | `uuid` | NOT NULL FK → roles.id | Role receiving capability. |
| `permission_id` | `permissionId` | `uuid` | NOT NULL FK → permissions.id | Backend-defined capability. |
| `grant_status` | `grantStatus` | `text` | NOT NULL | ACTIVE or REVOKED; check constrained. |
| `granted_at` | `grantedAt` | `timestamptz(3)` | NOT NULL; DB default | Grant time. |
| `granted_by_user_id` | `grantedByUserId` | `uuid` | NULL FK → users.id | Grant actor; NULL only for controlled system provisioning. |
| `approved_by_user_id` | `approvedByUserId` | `uuid` | NULL FK → users.id | Separate approver where policy requires it. |
| `approved_at` | `approvedAt` | `timestamptz` | NULL | Approval instant. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation instant. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Allowlisted reason for high-risk changes. |

**Keys/actions:** PK id; FKs to role, permission, granting and approving users use ON DELETE RESTRICT. Ordinary grant paths cannot alter protected system roles or permission definitions.

**Constraints/indexes:** Unique partial (role_id, permission_id) WHERE grant_status = ACTIVE prevents duplicate current grants while preserving revoked history and allowing re-grant. This likely needs custom SQL if not representable by selected Prisma syntax. Check grant/revocation timestamp consistency. Index (role_id, grant_status) for effective permissions and (permission_id, grant_status) for impact analysis.

**Lifecycle and privilege boundary:** Grant/revoke is a transaction: authenticate actor; resolve grant authority (distinct from permission to perform the business action); validate protected permission and approval policy; write grant history; increment authorization_version for users with active assignment to the changed role; emit safe security/audit events. Require a distinct approver only for the high-risk cases selected by policy; OQ-ORG-004/OQ-AUD-002 do not define that set yet.

**Trace:** NFR-SEC-001/003, NFR-DATA-001, BR-AUD-001; OQ-ORG-004, OQ-AUD-001/002.

## Trade-offs

Permission codes could be hard-coded without a table, but a catalogue supports role-permission FKs, protected metadata, deprecation history, and administration views. The backend remains the source of allowed codes; no arbitrary Permission CRUD is exposed. An implicit many-to-many relation is smaller but cannot carry grantor, approval, revocation, or audit data; explicit RolePermission is selected.
