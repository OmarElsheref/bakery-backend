# Employee-to-Branch Assignments

> **Status: Proposed.** Operational membership and permission grants are separate records with separate owners.

## Entity: `EmployeeBranchAssignment` → `employee_branch_assignments`

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable assignment-history key. |
| `employee_profile_id` | `employeeProfileId` | `uuid` | NOT NULL FK → `employee_profiles.id` | Staff member assigned. |
| `branch_id` | `branchId` | `uuid` | NOT NULL FK → `branches.id` | Operational destination branch. |
| `assignment_status` | `assignmentStatus` | `text` | NOT NULL | Proposed `ACTIVE`, `REVOKED`, `EXPIRED`; check constrained. |
| `is_primary` | `isPrimary` | `boolean` | NOT NULL DEFAULT false | Whether this is the employee's primary active branch. |
| `starts_on` | `startsOn` | `date` | NOT NULL | First date membership applies. |
| `ends_on` | `endsOn` | `date` | NULL | Optional final date; inclusive/exclusive convention must be approved. |
| `assigned_by_user_id` | `assignedByUserId` | `uuid` | NULL FK → `users.id` | Actor making the assignment; NULL only for controlled import/provisioning. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Assignment record creation instant. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation instant. |
| `revoked_by_user_id` | `revokedByUserId` | `uuid` | NULL FK → `users.id` | Revocation actor. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Bounded reason for transfer/revocation when policy requires. |

**Cardinality/ownership:** Employee and Branch are many-to-many through this history-bearing join. EmployeeBranchAssignment says where the employee may be rostered operationally; it does not say which application permissions they have. Phase 4.2 `UserRoleAssignment` says what role is granted to the associated `User` at BUSINESS or BRANCH scope. A manager relationship is a third, independent concept.

**Keys/actions:** PK `id`; FK to EmployeeProfile, Branch, assigning User, and revoking User use `ON DELETE RESTRICT`. Archive Employee/Branch and retain assignment evidence rather than cascading deletion.

**Checks/unique indexes:** `ends_on IS NULL OR ends_on >= starts_on` under the proposed inclusive date convention; REVOKED requires `revoked_at`; ACTIVE requires no revocation instant. Prevent duplicate active `(employee_profile_id, branch_id)` assignments with a partial unique index. At most one active primary branch per employee uses a second partial unique index `(employee_profile_id) WHERE assignment_status='ACTIVE' AND is_primary=true`. A primary assignment must itself be active. Candidate indexes `(branch_id, assignment_status, employee_profile_id)` and `(employee_profile_id, assignment_status, starts_on)` support rosters and staff branch lookup.

If future-dated overlapping assignments with changing ranges are permitted, partial current-status uniqueness alone does not prevent date-range overlap; a transaction validates overlap, with PostgreSQL range exclusion only after extension/version and operational approval. Avoid duplicate entries for the same active employee/branch.

**Lifecycle and concurrency:** To assign/reassign, lock the EmployeeProfile row; verify status ACTIVE and Branch status ACTIVE, TEMPORARILY_CLOSED, or an explicitly approved permitted state; close or revoke the prior record and insert the new record. For primary-branch changes, lock the employee, unset the old primary and set the new active assignment in one transaction; the partial unique index is the final concurrency guard. Concurrent writes serialize/retry on a uniqueness conflict. Branch closure policy must not automatically delete membership.

**Authorization integration:** A branch-scoped staff grant should be effective only if the target employee is active and has an active assignment to the grant's branch, under OQ-ORG-003/004. Cross-domain validation and revocation must be coordinated with Identity's `UserRoleAssignment`; assignment membership alone never grants permissions. Business-wide grants are not implied by membership at any branch. Termination/suspension ends or blocks relevant membership and triggers grant review/revocation under a coordinated use case.

**Sensitivity/retention/trace:** Employee work location and actor attribution are restricted personnel data. Retain revoked/expired rows for history under OQ-DATA-001/OQ-AUD-001; no legal period is invented. FR-ORG-003; BR-ORG-003, BR-AUD-001; OQ-ORG-003/004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
