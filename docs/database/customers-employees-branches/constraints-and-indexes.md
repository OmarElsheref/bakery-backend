# Customers, Employees, and Branches Constraints and Indexes

> **Status: Mixed after Phase 5.6.1.** Foundation Branch requirements (paired/bounded coordinates, required bilingual names, timezone, archive/history and RESTRICT actions) are approved in direction. Exact branch status/archive predicates and all non-foundation domain constraints remain proposed. Partial indexes and custom SQL require Prisma/PostgreSQL compatibility verification before implementation.

## Durable local constraints

| Entity | Proposed constraint |
| --- | --- |
| CustomerProfile | Unique user_id; status/archive consistency; preferred branch is optional and RESTRICT-protected. |
| CustomerAddress | Active default uniqueness per customer; coordinate pair and latitude/longitude bounds; E.164 phone/country validation; required minimum address fields. |
| EmployeeProfile | Unique user_id and employee_code; allowed status/type set; hired_on ≤ terminated_on; terminated state/date consistency; no self-manager. |
| Department / JobPosition | Unique stable code; nonblank English or Arabic display name/title; status/archive consistency; referenced rows are archived, not deleted. |
| EmployeeEmploymentHistory | Non-empty allowlisted changed_fields; event/status/type checks; immutable ordinary-application behavior; actor and before/after references use RESTRICT. |
| EmployeeBranchAssignment | Unique active employee/branch pair; at most one active primary branch per employee; end date cannot precede start date; status/revocation consistency. |
| Branch | Unique branch_code; ISO country code; paired bounded coordinates; normalized phone; valid candidate lifecycle status; archive/status consistency; IANA time zone validation at write. |
| BranchWorkingHour | ISO day 1..7; unique branch/day/period; valid all-day or timed shape; overnight flag consistent with local times; no duplicate/overlap across weekly cycle. |
| BranchSpecialHour | Unique active branch/date/period; one active closure per day; closure has no interval; replacement period shape valid; no closure/replacement mixture or overlapping periods. |
| BranchStatusHistory | Candidate status values; expected reopen only for temporary closure and after effective time; current branch state and event update atomically. |

PostgreSQL CHECK constraints can enforce row-local facts. They cannot verify User/Branch/Employee lifecycle in other rows, manager-cycle absence, schedule overlap across recurrence boundaries, branch assignment and role-grant alignment, or valid status transitions; those need an authorized transaction and may need a trigger/exclusion constraint only after deeper review.

## Partial uniqueness and default address

```sql
-- Illustrative documentation only; do not execute in Phase 4.3.
CREATE UNIQUE INDEX uq_customer_addresses_active_default
  ON customer_addresses (customer_profile_id)
  WHERE is_default = true AND archived_at IS NULL;

CREATE UNIQUE INDEX uq_employee_branch_active_pair
  ON employee_branch_assignments (employee_profile_id, branch_id)
  WHERE assignment_status = 'ACTIVE';

CREATE UNIQUE INDEX uq_employee_branch_active_primary
  ON employee_branch_assignments (employee_profile_id)
  WHERE assignment_status = 'ACTIVE' AND is_primary = true;
```

The profile row is locked when changing defaults/primary branch; unique partial indexes remain the final race guard. If address archival removes the default, atomically set a user-selected replacement or leave no default and require explicit checkout selection. Never automatically select an arbitrary address.

## Schedule overlap strategy

Regular schedules and special hours are recurring/local-time structures, not simple UTC ranges. Validate all intervals including overnight continuation and the next local day while holding a Branch/schedule lock. Adjacent intervals may meet at an endpoint; intersecting intervals are rejected. Special closure plus replacement rows for the same branch/date are contradictory and rejected. A database exclusion constraint on materialized date-specific ranges could strengthen a later model, but may need `btree_gist`, extension review, and custom migrations; it does not alone validate an unbounded weekly recurrence or DST interpretation.

## Cross-row invariants requiring transaction checks

- Customer read/write identity ownership and permitted administrative override.
- Address ownership and default transition.
- Active manager, no manager-chain cycle, and any same-branch management rule.
- Employee status and branch status at assignment start.
- Active branch membership corresponding to any active branch-scoped UserRoleAssignment.
- Staff suspension/termination with staff-grant revocation and employee-assignment history.
- Department/position status before a new employee assignment.
- Complete-week and special-date overlap/precedence validation.
- Allowed branch lifecycle transition; no automatic side effects to active orders, inventory, or production.

## Query-driven indexes

| Query | Candidate index |
| --- | --- |
| Find profile from authenticated principal | Unique CustomerProfile.user_id / EmployeeProfile.user_id. |
| Customer's active address list | `(customer_profile_id, archived_at, created_at DESC)`; partial unique default index. |
| Staff roster by branch/status | `(branch_id, assignment_status, employee_profile_id)` and EmployeeProfile status/department indexes where query plans justify. |
| Reports by manager | `(reporting_manager_employee_id, employment_status)`. |
| Employment history | `(employee_profile_id, effective_at DESC, recorded_at DESC)`. |
| Branch directory and lifecycle | Unique code; status/city or status index only for measured queries. |
| Branch schedule for a date | BranchWorkingHour's branch/day/period unique index; `(branch_id, local_date, archived_at)` for exceptions; `(branch_id, effective_at DESC)` for status history. |

PK and unique constraints already create indexes. PostgreSQL does not automatically index every referencing FK; add FK lookup indexes where roster joins, parent updates, or history reads need them. Avoid duplicate or speculative indexes.

## Prisma/PostgreSQL compatibility

The project has not pinned a Prisma or PostgreSQL version. Prisma ORM v7 and v8 use materially different schema syntax; current Prisma 8 documentation reports partial-index authoring, while v7 support differs by release/feature status. Therefore validate exact syntax against the selected version before deciding which predicates need custom SQL. PostgreSQL local `time`, `date`, `numeric`, `timestamptz`, UUID, partial unique indexes, exclusion constraints, and timezone database behavior must be checked against the selected server. No extension is assumed installed. See [Prisma v7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes), [Prisma ORM 8 changelog](https://www.prisma.io/changelog/2026-08-02), and [PostgreSQL date/time types](https://www.postgresql.org/docs/current/datatype-datetime.html).
