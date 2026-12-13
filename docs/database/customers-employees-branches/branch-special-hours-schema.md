# Branch Special Hours and Closures

> **Status: Proposed date-specific override model.** Public holidays are not hardcoded; exceptions are explicit records.

## Entity: `BranchSpecialHour` → `branch_special_hours`

One row represents either one local-date closure override or one opening interval in a date-specific replacement schedule. Several `OPEN_PERIOD` rows may share a date; one `CLOSED` row may exist for a date. This avoids a separate schedule-set/period entity, at the cost of an application transaction enforcing the cross-row shape.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Exception interval key. |
| `branch_id` | `branchId` | `uuid` | NOT NULL FK → `branches.id` | Branch receiving override. |
| `local_date` | `localDate` | `date` | NOT NULL | Branch-local calendar date to override. |
| `exception_type` | `exceptionType` | `text` | NOT NULL | `CLOSED` or `OPEN_PERIOD`; check constrained. |
| `period_number` | `periodNumber` | `smallint` | NOT NULL | Positive order for replacement intervals; closed row uses 1. |
| `opens_at_local` / `closes_at_local` | `opensAtLocal` / `closesAtLocal` | `time` | NULL for closure or all-day | Date-specific local opening interval. |
| `closes_next_day` | `closesNextDay` | `boolean` | NOT NULL DEFAULT false | Overnight extension marker. |
| `is_all_day` | `isAllDay` | `boolean` | NOT NULL DEFAULT false | Whole local date for an OPEN_PERIOD row. |
| `reason_code` | `reasonCode` | `varchar(80)` | NULL | Bounded event/holiday/maintenance reason. |
| `reason_note` | `reasonNote` | `varchar(300)` | NULL | Optional non-sensitive explanation. |
| `created_by_user_id` | `createdByUserId` | `uuid` | NULL FK → `users.id` | Author; NULL only for controlled system import. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Audit instant. |
| `updated_at` | `updatedAt` | `timestamptz` | NOT NULL | Edit instant; update authority TBD. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Superseded/cancelled override retained for traceability. |

**Keys/FKs:** PK UUID; FK to Branch and creator User use `ON DELETE RESTRICT`. Unique `(branch_id, local_date, period_number)` among active rows, with a partial index on non-archived rows. A second partial unique permits at most one active `CLOSED` row for `(branch_id, local_date)`. Neither alone forbids a simultaneous CLOSED and OPEN_PERIOD row; the write transaction validates that invariant while locking Branch/date. Archived rows preserve history.

**Checks/indexes:** date-specific row is either CLOSED with no times, `is_all_day=false`, `closes_next_day=false`, `period_number=1`; or OPEN_PERIOD with valid all-day/timed shape matching BranchWorkingHour. Index `(branch_id, local_date, archived_at)` supports daily evaluation; partial unique index can serve the lookup. A closure and replacement schedule on the same date are contradictory and rejected. Multiple open intervals must not overlap after normalizing overnight periods.

## Precedence and overnight behavior

For a given branch and evaluated local date/time:

1. Branch lifecycle restriction applies first; `TEMPORARILY_CLOSED`, `INACTIVE`, or `ARCHIVED` blocks availability according to the approved lifecycle policy.
2. An active `CLOSED` exception closes that local date.
3. Active `OPEN_PERIOD` rows replace the regular weekly intervals for that local date.
4. If no active date exception exists, use BranchWorkingHour for the ISO weekday.

The database rejects both closure and replacement rows on the same date, rather than relying on row ordering. An overnight period is anchored to its starting local date. At the following local midnight, an explicit next-date closure/replacement takes precedence and truncates the incoming period; without a next-date override it continues to its defined close time. This rule is applied consistently to weekly and special intervals. DST gaps/repeated local times follow the unresolved Branch timezone policy; do not convert recurring special times to fixed UTC.

**Audit/lifecycle:** Changes should archive/supersede prior entries and create new rows in one actor-attributed transaction. No public-holiday generator or hidden recurring holiday rule is included. Retention and who may modify urgent closures follow OQ-ORG-003, OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001.

**Trace:** FR-ORG-002/004; BR-ORG-001/004; OQ-ORG-001, OQ-ORG-003, OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001.
