# Customer, Employee, and Branch Entity Dictionary

> **Status: Proposed.** Eleven entities are included; CustomerPreference and BranchSetting are deliberately evaluated and omitted.

## Shared conventions

- PKs are PostgreSQL `uuid`; UUIDv7 is a candidate pending pinned-toolchain review. Prisma models are singular PascalCase, database tables/columns plural/lower snake_case, fields camelCase and explicitly mapped.
- Event instants use `timestamptz` with UTC semantics. Birth dates are not collected. Effective employment dates use `date`; recurring schedules use local `time` plus Branch `time_zone`.
- FKs to User, CustomerProfile, EmployeeProfile, Branch, Department, and JobPosition generally use `ON DELETE RESTRICT`; preserve history by archiving rather than broad cascading deletion.
- Order delivery address and order branch are separate immutable Sales-owned snapshots, not among these 11 entities. Phase 4.2 contributes `User`, `UserRoleAssignment`, and `SecurityEvent`; none is recounted here.

## Inventory

| # | Model → table | Responsibility and key fields | Keys / constraints / query indexes | Lifecycle, sensitivity, trace |
| ---: | --- | --- | --- | --- |
| 1 | `CustomerProfile` → `customer_profiles` | Customer Management link to `User`; optional preferred Branch. `id`, `user_id`, `preferred_branch_id`, `profile_status`, timestamps, `archived_at`. | PK UUID; unique `user_id`; FKs User/Branch RESTRICT; status/archive check; lookup by user; preferred branch index only when queried. | No copied identity or derived totals; customer-owned access; archive/anonymize per OQ-DATA-001. FR-CUS-001/004; BR-CUS-001. |
| 2 | `CustomerAddress` → `customer_addresses` | Mutable saved delivery location/recipient. Customer FK, label, name/phone, ISO country, locality/address lines, optional coordinates, default flag, timestamps/archive. | PK UUID; FK Customer RESTRICT; active default partial unique per customer; lat/lon pair/range checks; `(customer_profile_id, archived_at, created_at)` list. | Sensitive PII/location; archive; order snapshots remain separate. FR-CUS-002; BR-CUS-001; OQ-ORG-001, OQ-DATA-001. |
| 3 | `EmployeeProfile` → `employee_profiles` | Current employment and directory facts linked to `User`: employee code, department, position, manager, type/status, hired/terminated dates. | PK UUID; unique User and employee_code; RESTRICT FKs/self-FK; date/status checks; directory, department, position, manager indexes. | Personnel data; current row canonical, all changes append history; no salary/ID/bank data. FR-ORG-003; BR-ORG-003. |
| 4 | `Department` → `departments` | Flat, bilingual organizational catalogue: unique code, names/descriptions, status, timestamps/archive. | PK UUID; unique department_code; name/status checks; status index only if measured. | Archive when referenced; no parent hierarchy absent requirement. OQ-ADM-001, OQ-DATA-001. |
| 5 | `JobPosition` → `job_positions` | Stable position code, bilingual title/description, optional department, status, timestamps/archive. | PK UUID; unique position_code; RESTRICT Department FK; status/title checks; `(department_id, position_status)` when queried. | Label only; never grants Role or Permission. FR-ORG-003; OQ-ORG-004. |
| 6 | `EmployeeEmploymentHistory` → `employee_employment_history` | Append-only prior/new employment values, changed fields, effective/recorded times, actor/reason. | PK UUID; FKs employee, before/after dept/position/manager, actor all RESTRICT; event/value checks; `(employee_profile_id, effective_at DESC, recorded_at DESC)`. | Sensitive personnel evidence; append-only and retention TBD. FR-ORG-003; BR-AUD-001; OQ-DATA-001/OQ-AUD-001/002. |
| 7 | `EmployeeBranchAssignment` → `employee_branch_assignments` | Operational employee membership at Branch, primary flag, date range, status, assigning/revoking actor. | PK UUID; FKs Employee/Branch/User RESTRICT; unique partial active employee/branch; unique partial active primary per employee; date/status checks; branch and employee roster indexes. | Revocation history retained; does not grant authorization. FR-ORG-003; BR-ORG-003; OQ-ORG-003. |
| 8 | `Branch` → `branches` | Single-business operational site: code, bilingual names, contact/address, coordinates, IANA timezone, lifecycle status, archive actor/time. | PK UUID; unique code; country/phone/coordinate/status checks; User archive-actor RESTRICT; status/city query index only if measured. | Public location/contact; archived not deleted; referenced by operational domains. FR-ORG-001/002/004; BR-ORG-001..004. |
| 9 | `BranchWorkingHour` → `branch_working_hours` | Weekly local wall-clock interval by ISO weekday and period, with explicit all-day/overnight form. | PK UUID; Branch FK RESTRICT; unique branch/day/period; day/period/time-shape checks; schedule indexed by the unique key; overlap across periods is transactionally checked. | Replace with archived/recorded edits under audit policy. FR-ORG-002/004; OQ-ORG-001. |
| 10 | `BranchSpecialHour` → `branch_special_hours` | Date-specific CLOSED override or replacement open interval with reason/actor. | PK UUID; Branch/User RESTRICT; active branch/date/period unique; partial unique closed/day; shape checks; overlap and closure/replacement conflict checked under branch/date lock. | Supersede/archive, keep actor evidence; no hardcoded holidays. FR-ORG-002/004; OQ-ORG-001, OQ-AUD-001/002. |
| 11 | `BranchStatusHistory` → `branch_status_history` | Immutable status transition from prior to new state with effective/recorded times, actor, reason, estimated reopen. | PK UUID; Branch/User RESTRICT; status/expected-reopen checks; `(branch_id, effective_at DESC, changed_at DESC)`; status plus history updated atomically. | Operational evidence; no automatic order cancellation/reopening; OQ-DATA-001/OQ-AUD-001/002. |

## Evaluated, not modeled as entities

- **CustomerPreference:** omitted. Language, consent, communication preferences, and preferred branch have distinct existing owners; only the bounded preferred-branch FK resides on CustomerProfile. No generic key/value table.
- **BranchSetting:** omitted. Delivery/pickup, order intake, production, stock, catalog, pricing, and payment settings belong to their respective domains. No unrestricted JSON or credentials.
- **Customer code:** omitted until a customer-facing operational need is approved. UUID is sufficient as internal key.
- **Department parent:** omitted; no hierarchy requirement currently justifies cycle handling.

Detailed native types, nullability, checks, actions, ownership, and traces are specified in each linked entity document from the [index](README.md).
