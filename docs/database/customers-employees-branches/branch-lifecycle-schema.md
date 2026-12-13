# Branch Lifecycle and Status History

> **Status: Proposed.** Current lifecycle state lives on Branch; status history is append-only evidence.

## Entity: `BranchStatusHistory` → `branch_status_history`

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Lifecycle event ID. |
| `branch_id` | `branchId` | `uuid` | NOT NULL FK → `branches.id` | Branch changed. |
| `previous_status` | `previousStatus` | `text` | NULL only at creation | Prior state. |
| `new_status` | `newStatus` | `text` | NOT NULL | Proposed `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, `ARCHIVED`. |
| `effective_at` | `effectiveAt` | `timestamptz` | NOT NULL | When the transition applies. |
| `changed_at` | `changedAt` | `timestamptz` | NOT NULL; DB default proposed | When recorded. |
| `changed_by_user_id` | `changedByUserId` | `uuid` | NULL FK → `users.id` | Responsible actor; NULL only for controlled system/import change. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Bounded closure/status reason. |
| `reason_note` | `reasonNote` | `varchar(500)` | NULL | Optional operational context; no secrets or unnecessary personal data. |
| `expected_reopen_at` | `expectedReopenAt` | `timestamptz` | NULL | Estimate for temporary closure only; not an automatic reopening instruction. |

FKs to Branch and User use `ON DELETE RESTRICT`. Index `(branch_id, effective_at DESC, changed_at DESC)` supports lifecycle history; actor/time index only if audit review needs it. Check the new/previous status vocabulary and that an expected reopening time is after the effective time and only accompanies TEMPORARILY_CLOSED. Branch current status and one history row are written atomically. The first creation event has NULL previous status. Current Branch is canonical for operational decisions; history is immutable evidence.

## Candidate transition rules

| Current | Proposed next states |
| --- | --- |
| ACTIVE | TEMPORARILY_CLOSED, INACTIVE, ARCHIVED |
| TEMPORARILY_CLOSED | ACTIVE, INACTIVE, ARCHIVED |
| INACTIVE | ACTIVE, ARCHIVED |
| ARCHIVED | none through ordinary operations; reopening requires a reviewed exceptional process |

This matrix is **PROPOSED**, not an approved business process. Every transition is checked by an application transaction that locks the Branch row; a DB CHECK cannot enforce the transition against the prior row. Status update, history insert, schedule-impact marker if needed, and safe audit event should commit together.

## Operational effects requiring owner policy

- A non-active lifecycle state blocks new branch availability/selection according to the approved policy.
- Closing a branch does not automatically cancel existing orders, delete inventory, end employee records, or erase branch-scoped role history.
- Pending production and fulfillment need explicit reschedule, pause, reroute, or customer-contact rules in their own domains. Existing confirmed orders retain their original branch snapshot. No stock is transferred automatically.
- EmployeeBranchAssignment may remain historical; active authorization grants may need suspension/revocation through Identity. These changes require coordination and audit, not cascade deletion.
- `expected_reopen_at` is informational. A separate authorized transition is required to set ACTIVE; time passing does not flip status automatically.

**Trace:** FR-ORG-002/004; BR-ORG-001..004, BR-AUD-001; OQ-ORG-001..004, OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001.
