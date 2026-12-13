# Branch Recurring Working Hours

> **Status: Proposed local recurring schedule.** A weekly time is a wall-clock rule for a branch, not a fixed UTC instant.

## Entity: `BranchWorkingHour` → `branch_working_hours`

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Schedule interval ID. |
| `branch_id` | `branchId` | `uuid` | NOT NULL FK → `branches.id` | Branch whose local schedule applies. |
| `iso_day_of_week` | `isoDayOfWeek` | `smallint` | NOT NULL | ISO numbering: Monday=1 through Sunday=7. |
| `period_number` | `periodNumber` | `smallint` | NOT NULL | Stable ordering for multiple intervals on one weekday. |
| `opens_at_local` | `opensAtLocal` | `time` | NULL only for all-day period | Local wall-clock opening. |
| `closes_at_local` | `closesAtLocal` | `time` | NULL only for all-day period | Local wall-clock closing. |
| `closes_next_day` | `closesNextDay` | `boolean` | NOT NULL DEFAULT false | Explicit overnight marker when close time is earlier than open time. |
| `is_all_day` | `isAllDay` | `boolean` | NOT NULL DEFAULT false | Explicit 24-hour period for the named local day; opening/closing times are NULL and `closes_next_day=false`. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC record-management instants. |

**Closed day representation:** A weekday with no rows is closed. It is not necessary to create a fake `00:00–00:00` interval. `is_all_day=true` represents a full local calendar day, avoiding ambiguous equal open/close times. Explicit interval rows require start and end times to differ; `closes_next_day` must equal whether the end time falls earlier than the start time.

**Keys/checks/indexes:** PK; FK `branch_id` `ON DELETE RESTRICT`; unique `(branch_id, iso_day_of_week, period_number)`; `iso_day_of_week BETWEEN 1 AND 7`; positive period number; check either an all-day row with NULL times or a timed row with both times and valid overnight flag. Query index `(branch_id, iso_day_of_week, period_number)` is already the unique index; do not add a duplicate. A full-day interval cannot coexist with another interval for the same branch/day.

**Overlap/concurrency:** Ordinary uniqueness does not prevent intervals such as 09:00–12:00 and 11:00–14:00 or an overnight interval overlapping the following weekday. Validate the complete 7-day weekly cycle, expanding overnight spans into the next day, in the schedule-update use case. Lock the Branch row (or a schedule-version row) while replacing a full schedule so two administrators cannot validate against stale schedules. A custom exclusion constraint on a normalized range can help for dated concrete intervals, but recurring weekly rules cross weekday boundaries and time zones; do not claim one range index fully enforces recurrence without a reviewed design and required PostgreSQL extension/operator class.

**Timezone and UTC evaluation:** Read the branch's IANA `time_zone`, combine the relevant local date with these `time` values, then resolve the local interval using a timezone-aware library/database rule set to UTC instants for availability checks. Never pre-store a permanent UTC schedule: daylight-saving offsets can change. If a local time is nonexistent or occurs twice at a DST transition, the evaluation policy must be explicitly approved; until then schedule edits around such edge cases should fail validation or require an explicit offset/disambiguation choice. Store actual order promises/appointments as UTC instants plus their source branch/timezone context in the owning order/fulfillment model.

**Schedule semantics:** Overnight means the interval is anchored on its listed ISO weekday and ends on the following local calendar day. The next day's special closure/replacement rules take effect at local midnight and truncate an incoming weekly interval where they apply. Adjacent periods may touch at endpoints but may not overlap. This is a proposed deterministic rule, not a final customer promise/availability policy.

**Lifecycle/security/trace:** Preserve prior schedules through controlled history/audit evidence when edited; no broad cascade delete. Schedule edits require an authorized branch/business scope and actor/reason where policy requires. FR-ORG-002/004; BR-ORG-001/004; OQ-ORG-001/003, OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001, OQ-OPS-001.
