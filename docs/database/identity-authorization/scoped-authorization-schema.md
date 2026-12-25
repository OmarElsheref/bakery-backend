# Scoped Role Assignments and Authorization Invariants

> **Phase 5.6.1 overlay:** BUSINESS/BRANCH scope, the matching null/non-null `branch_id` shape, historical assignment, distinct active uniqueness by scope and direct self-escalation prevention are owner-approved directions. The candidate assignment status list and exact active predicates remain unapproved. See the [final specification](../final-review/foundation-schema-final-specification.md) and [remaining decisions](../final-review/foundation-schema-remaining-decisions.md).

## Entity: UserRoleAssignment → user_role_assignments

**Purpose / owner:** Historical grant of one Role to one User for a BUSINESS-wide or BRANCH scope. It does not copy permissions onto the user and it does not by itself authorize ownership of any customer record.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Grant-history row. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Assigned principal. |
| `role_id` | `roleId` | `uuid` | NOT NULL FK → roles.id | Assigned role. |
| `scope_type` | `scopeType` | `text` | NOT NULL | BUSINESS or BRANCH; check constrained. |
| `branch_id` | `branchId` | `uuid` | NULL; FK → Organization `branches.id` in the combined future schema | Required iff scope_type is BRANCH; see the proposed Branch and EmployeeBranchAssignment in [Phase 4.3](../customers-employees-branches/README.md). |
| `assignment_status` | `assignmentStatus` | `text` | NOT NULL | PENDING_APPROVAL, ACTIVE, REVOKED, EXPIRED, DENIED; check constrained. |
| `effective_at` | `effectiveAt` | `timestamptz` | NULL until approval | Time from which the grant is eligible. |
| `expires_at` | `expiresAt` | `timestamptz` | NULL for no scheduled end | Optional end; exact policy is TBD. |
| `assigned_by_user_id` | `assignedByUserId` | `uuid` | NULL FK → users.id | Grant initiator; NULL only for controlled bootstrap/system work. |
| `approved_by_user_id` | `approvedByUserId` | `uuid` | NULL FK → users.id | Separate approver when risk policy requires approval. |
| `approved_at` | `approvedAt` | `timestamptz` | NULL | Approval instant. |
| `revoked_by_user_id` | `revokedByUserId` | `uuid` | NULL FK → users.id | Revoking actor. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation instant. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Bounded reason code; sensitive grants should require a reason. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; DB default | Request/grant row creation time. |

**Keys and referential actions:** PK id; user and role FKs use ON DELETE RESTRICT. Future branch_id FK also uses RESTRICT so branch archival/deletion cannot erase authorization history. Actor/approver/revoker FKs use RESTRICT; anonymize the principal under approved lifecycle rather than deleting evidence.

**Row checks:** scope_type BUSINESS requires branch_id IS NULL; scope_type BRANCH requires branch_id IS NOT NULL. Check expires_at > effective_at when both exist; ACTIVE requires approval timestamp/effective time according to the chosen one-step/two-step policy; REVOKED has revoked_at; self-grant is prohibited where assigned_by_user_id = user_id. Validate that scope_type complies with roles.scope_policy in the application transaction because CHECK cannot inspect another table.

**Duplicate active grants:** PostgreSQL ordinary uniqueness treats NULL values as distinct, so one composite UNIQUE(user_id, role_id, scope_type, branch_id) does not prevent multiple BUSINESS rows with NULL branch_id. Use two partial unique indexes:

`UNIQUE (user_id, role_id) WHERE scope_type = 'BUSINESS' AND assignment_status = 'ACTIVE'`

`UNIQUE (user_id, role_id, branch_id) WHERE scope_type = 'BRANCH' AND assignment_status = 'ACTIVE'`

These permit retained REVOKED/EXPIRED history and distinguish branch grants. A new grant transaction first transitions expired/current rows when appropriate. Partial indexes require custom SQL if the selected Prisma version cannot represent them. PostgreSQL's NULLS NOT DISTINCT is an alternative on newer server versions, but these documents do not impose a minimum version for it.

**Indexes:** user_id, assignment_status, scope_type for a user's effective grants; role_id, assignment_status for role impact/revocation; branch_id, assignment_status for branch administrators; unique partial indexes above. Retain current queries as the index justification.

## Scope semantics

- BUSINESS means business-wide access inside the one approved business. It has no business_id/tenant_id column because there is exactly one business.
- BRANCH means authority applies only to the referenced Organization Branch. The actor's eligible branch IDs are resolved on the server; a request's branch parameter is not proof.
- The Role row's scope_policy should be BUSINESS_ONLY, BRANCH_ONLY, or BUSINESS_OR_BRANCH. Candidate Super Admin is business-wide; candidate Branch Manager is branch-specific. These defaults are proposals, not final role definitions.
- Customer-owned resources still require owner checks. BUSINESS scope does not automatically grant access to every customer's personal data.
- No row-level security or tenant filtering is proposed in this phase; application authorization resolves actor, role, scope, resource owner, and domain rules.

## Separate grant authority from operation authority

Possessing a business permission such as inventory.stock.adjust or payments.refund.approve must not confer permission to grant that permission or assign a role. Role/grant administration uses a separate, narrowly scoped permission and separate approval rules. An actor can grant only roles/scopes they are authorized to delegate, and the role's permission set cannot exceed the actor's grantable boundary unless an explicitly approved owner-level exception applies. Do not permit ordinary self-grants or client-selected business-wide scope. High-risk actions can require a distinct approver; the list of high-risk grants and thresholds remains OQ-ORG-004/OQ-AUD-002.

Every assignment and role-permission change increments the authorization_version for affected users in the same transaction. Effective-permission caches key on that version; a token/cache is not trusted if its version is stale. Role permission changes can affect many users, so measure this fan-out before implementation and consider a strongly consistent version registry if the business grows.

## Protecting the last valid Super Admin

A row CHECK cannot assert that a table still contains at least one eligible Super Admin. The proposed use-case transaction serializes every action that can remove eligibility:

1. Lock the protected Super Admin Role row as a global serialization point.
2. Lock the target assignment and user rows in stable order.
3. Apply the proposed revoke, user suspension/deactivation, or other state change tentatively.
4. Recount ACTIVE business-wide Super Admin assignments joined to ACTIVE users.
5. If the count would become zero, roll back and require a different approved path.
6. Commit the change and its security/audit event together.

Grant, revoke, role archive, user suspension/deactivation, and any future employee-disable workflow that affects this eligibility must use the same lock protocol. This works only if every writer follows that protocol; restricting writes to the owning application role is part of the invariant. MFA eligibility may be added to the count only if the MFA policy is approved. Initial Super Admin bootstrap is a separate controlled operational process; no seed data is created here.

## Cross-domain boundary and trace

The branch relation references the proposed Organization-owned Branch in [Phase 4.3](../customers-employees-branches/README.md). Identity owns role assignment policy and stores the User principal; Organization owns EmployeeProfile and EmployeeBranchAssignment. A branch-scoped grant's eligibility can depend on active employment/membership, but those records do not grant permission. No tenant ownership is introduced. FR-ORG-001/003/004; NFR-SEC-001/003, NFR-DATA-001; BR-ORG-001/003, BR-AUD-001; OQ-ORG-003/004, OQ-ADM-001, OQ-AUD-001/002.
