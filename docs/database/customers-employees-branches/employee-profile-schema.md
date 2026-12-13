# Employee Profile Schema

> **Status: Proposed.** Employment facts are Organization-owned and distinct from the Identity account and authorization grant.

## Entity: `EmployeeProfile` → `employee_profiles`

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable employment-profile key. |
| `user_id` | `userId` | `uuid` | NOT NULL UNIQUE FK → `users.id` | Identity principal; allows only one employee profile per User. |
| `employee_code` | `employeeCode` | `varchar(32)` | NOT NULL UNIQUE | Immutable staff-facing identifier; generation policy is not selected. Do not recycle after termination. |
| `department_id` | `departmentId` | `uuid` | NULL FK → `departments.id` | Current organizational department. |
| `job_position_id` | `jobPositionId` | `uuid` | NULL FK → `job_positions.id` | Current job title/catalogue entry. |
| `reporting_manager_employee_id` | `reportingManagerEmployeeId` | `uuid` | NULL self-FK → `employee_profiles.id` | Optional reporting relationship; never grants permissions. |
| `employment_type` | `employmentType` | `text` | NOT NULL | Proposed `FULL_TIME`, `PART_TIME`, `CONTRACT`, `TEMPORARY`. |
| `employment_status` | `employmentStatus` | `text` | NOT NULL | Proposed `PENDING_ONBOARDING`, `ACTIVE`, `ON_LEAVE`, `SUSPENDED`, `TERMINATED`. |
| `hired_on` | `hiredOn` | `date` | NOT NULL | Start date of the current/most recent employment stint. |
| `terminated_on` | `terminatedOn` | `date` | NULL | End date for a terminated stint. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Record creation instant. |
| `updated_at` | `updatedAt` | `timestamptz` | NOT NULL; update authority TBD | Last current-state change. |

**Owner and data separation:** Organization owns this row. Do not copy name, email, phone, preferred language, password, authentication state, roles, salary, national ID, bank information, attendance, leave balance, or recruitment documents. Phase 4.2 `User` remains the principal and may independently have a `CustomerProfile`.

**Keys/actions:** PK `id`; unique `user_id` and `employee_code`; FKs to `users`, Department, JobPosition, and self manager use `ON DELETE RESTRICT`. A referenced catalogue item is archived, not hard-deleted. User FK does not cascade; identity deletion/anonymization follows OQ-DATA-001.

**Checks/indexes:** employment type/status candidate membership checks; `hired_on <= terminated_on` when both exist; proposed `TERMINATED` requires `terminated_on IS NOT NULL`, non-terminated requires it be NULL. Manager cannot equal self. Index `(department_id, employment_status)`, `(job_position_id, employment_status)`, and `(reporting_manager_employee_id, employment_status)` only for real staff directory/roster queries; unique keys already index user/code.

**Status semantics:** Employment status is not `users.account_status`. `SUSPENDED` or `TERMINATED` blocks staff actions by requiring an active employment and branch-assignment check. It coordinates revocation or expiry of relevant `UserRoleAssignment` grants through Identity; it does not automatically disable the User, a CustomerProfile, customer purchases, or unrelated customer grants. Exact transition and approval policy remains OQ-ORG-003/004 and OQ-ADM-001.

**Lifecycle/history:** Current values on this row are the Organization operational source of truth. Every accepted change to status, type, department, position, manager, hire/termination date is committed with an append-only `EmployeeEmploymentHistory` event in the same transaction. Do not update the current row without its history event. Termination ends current branch assignments and applicable staff grants through the owning contracts; rehire reuses the EmployeeProfile/code only if policy allows, records a new employment stint, clears the current termination date, and creates new assignment records rather than resurrecting revoked history.

**Sensitivity/trace:** Employment and staff association data, restricted to authorized organization workflows. FR-ORG-003; BR-ORG-003/004, BR-AUD-001; OQ-ORG-003/004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.

## Employee-code generation

The unique code is useful in staff-facing rosters and support, but the exact format/prefix/sequence is unresolved. Generate it using a database sequence or collision-resistant server-side allocator, enforce uniqueness in PostgreSQL, retry a unique conflict safely, and never use `MAX()+1`, personal information, or code recycling. If no operational use is approved, remove the field before the first migration and use the UUID internally.
