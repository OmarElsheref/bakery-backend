# Employee Employment History

> **Status: Proposed current-state plus append-only change history.** No payroll, attendance, recruitment, or leave ledger is included.

## Entity: `EmployeeEmploymentHistory` → `employee_employment_history`

The `EmployeeProfile` row is the current operational source of truth. This entity is an immutable record of accepted changes, not a competing effective-dated current-state table and not a generic audit log. Current-row update and history insert must be one transaction. If either write fails, neither is committed.

| Column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Change-event ID. |
| `employee_profile_id` | `employeeProfileId` | `uuid` | NOT NULL FK → `employee_profiles.id` | Employee whose employment facts changed. |
| `event_type` | `eventType` | `text` | NOT NULL | Proposed `HIRED`, `REHIRED`, `STATUS_CHANGED`, `EMPLOYMENT_CHANGED`, `TERMINATED`, `CORRECTED`; check constrained. |
| `changed_fields` | `changedFields` | `text[]` | NOT NULL | Non-empty allowlisted names identifying which before/after values are meaningful. |
| `previous_status` / `new_status` | `previousStatus` / `newStatus` | `text` | NULL as applicable | Before/after employment status. |
| `previous_type` / `new_type` | `previousType` / `newType` | `text` | NULL as applicable | Before/after employment type. |
| `previous_department_id` / `new_department_id` | `previousDepartmentId` / `newDepartmentId` | `uuid` | NULL; FK → `departments.id` | Before/after department. |
| `previous_job_position_id` / `new_job_position_id` | `previousJobPositionId` / `newJobPositionId` | `uuid` | NULL; FK → `job_positions.id` | Before/after job position. |
| `previous_manager_id` / `new_manager_id` | `previousManagerId` / `newManagerId` | `uuid` | NULL; self-domain FK → `employee_profiles.id` | Before/after manager. |
| `previous_hired_on` / `new_hired_on` | `previousHiredOn` / `newHiredOn` | `date` | NULL as applicable | Stint start before/after. |
| `previous_terminated_on` / `new_terminated_on` | `previousTerminatedOn` / `newTerminatedOn` | `date` | NULL as applicable | Stint end before/after. |
| `effective_at` | `effectiveAt` | `timestamptz` | NOT NULL | When the accepted change takes effect. |
| `recorded_at` | `recordedAt` | `timestamptz` | NOT NULL; DB default proposed | When the event was written. |
| `changed_by_user_id` | `changedByUserId` | `uuid` | NULL FK → `users.id` | Responsible actor; NULL only for controlled system/import event. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Allowlisted reason where policy requires it. |
| `reason_note` | `reasonNote` | `varchar(500)` | NULL | Limited explanation; prohibit sensitive/unnecessary data. |

Before/after columns are nullable because a field can be absent at one side (for example, a previously absent manager). `changed_fields` identifies which fields were part of this event; its allowed names and correspondence to populated before/after values are validated by the Organization use case and a reviewed DB check where practical. A removal sets the corresponding new value to NULL, distinct from an unchanged field omitted from `changed_fields`.

**FK/actions/constraints:** PK UUID; FK to EmployeeProfile, before/after Department/JobPosition/Manager, and actor User use `ON DELETE RESTRICT`. Check non-empty `changed_fields`, event type, new status/type candidate values, and `effective_at`/`recorded_at` consistency per allowed backdated correction policy. Index `(employee_profile_id, effective_at DESC, recorded_at DESC)` for personnel history; index actor/time only if audit review needs it. No update/delete API for ordinary application roles; corrections append a correcting event.

**Termination and rehire:** Termination sets current status and `terminated_on`, ends active employee branch assignments, and coordinates staff-grant revocation in the same authorized workflow; it does not delete the profile or disable an unrelated CustomerProfile. Rehire retains prior history and employee code, starts a new stint with a new `hired_on`, clears current `terminated_on`, and inserts `REHIRED`; former assignments remain ended and new assignment rows are created. Whether the same employee code/profile is reused is owner policy.

**Source-of-truth rule:** current values come only from EmployeeProfile; history is evidence of transitions and supports review/reconstruction, not current reads. For a retroactive correction, record before/after and actor/reason and update current state in a controlled transaction. Future-dated changes require a separate effective scheduling policy and are not implied here.

**Sensitivity/retention/trace:** Personnel data is sensitive; restrict access and avoid storing salary, ID documents, bank details, medical details, or free-form sensitive reasons. OQ-DATA-001 and OQ-AUD-001/002 decide retention/access. FR-ORG-003; BR-ORG-003, BR-AUD-001; OQ-ORG-003, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
