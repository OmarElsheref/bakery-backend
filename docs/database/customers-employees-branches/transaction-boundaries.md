# Customer, Employee, and Branch Transaction Boundaries

> **Status: Design only.** No transaction code or database has been created.

## General rules

- The module owning a fact owns its write. A Customer, Organization, Identity, Sales, or Fulfillment coordinator may call public application contracts; it must not bypass another module to update its tables.
- Use short database transactions. Do not call email/SMS, geolocation, maps, analytics, or other remote providers while holding locks.
- For every cross-row invariant, identify the lock row, recheck inside the transaction, and retain the relevant unique/FK/check constraint as a final guard.
- For an unexpected unique conflict, roll back and re-read/retry a bounded number of times; map the result to the existing safe bilingual API contract only in a later implementation phase.
- Event/audit record and state change commit together where both are required. Retention/immutable controls remain OQ-DATA-001/OQ-AUD-001/002.

## Use-case boundaries

| Use case | Atomic writes and checks | Concurrency/side-effect notes |
| --- | --- | --- |
| Customer profile creation | Customer-owned `CustomerProfile`; validate `User` exists and profile creation is allowed. If registration requires profile, coordinate Identity User creation and Customer insert in one explicitly owned orchestration transaction. | Unique user_id makes duplicate onboarding safe. Identity and Customer each retain write ownership. Whether profile is mandatory at registration is unresolved. |
| Saved address creation | Validate authenticated owner and active profile; insert address; apply default only under approved first-address/default policy. | Lock profile before “first address becomes default” decision; partial unique default index resolves a race. |
| Change default address | Lock CustomerProfile; confirm chosen address is active and belongs to it; clear old default and set new default. | One transaction; unique partial index is race guard. Never accept an address ID without owner check. |
| Archive address | Lock profile/address; confirm ownership; if default, require explicit replacement or leave no default; archive and transition default atomically. | Old order snapshot unaffected. Concurrent default change rechecks after lock. |
| Employee onboarding | Validate Identity User and active Department/Position; insert EmployeeProfile and initial HIRED history event; create any approved initial EmployeeBranchAssignment separately in same coordinated onboarding flow. | Unique user/code; never create system grants merely because employment profile exists. Initial status/type are policy inputs, not invented defaults. |
| Employee attribute/status change | Lock EmployeeProfile; compare current values; update current state and append one history event with changed fields, actor, effective/recorded time and reason. | History event and current row either both commit or neither. Restrict changes to archived departments/positions. |
| Add/revoke branch assignment | Lock EmployeeProfile and affected Branch; validate active employee/branch and assignment date/range; insert or revoke assignment with actor. | Partial unique pair prevents duplicate active membership. Check Identity grants in a coordinated workflow where required; membership itself grants no permission. |
| Primary branch change | Lock EmployeeProfile; verify new assignment active and date-valid; unset old primary and set new primary in one transaction. | Unique partial primary index; serialize concurrent changes per employee. No arbitrary fallback when primary is removed. |
| Employee reassignment | In one Organization-owned transaction, end/revoke old assignment, insert new assignment and possibly change primary, write history. Coordinate Identity to retain/revoke/replace only the grants whose scope/policy requires it. | OQ-ORG-003 decides whether both branches can overlap during transition and approval. Do not delete old assignment evidence. |
| Employee suspension/termination | Lock EmployeeProfile; update status/dates; append history; expire/revoke relevant assignments; coordinate Identity grant revocation/session consequence under Identity policy; add audit event. | Does not automatically deactivate User or CustomerProfile. Must not leave an unauthorized active branch grant. Cross-module failure rolls back all same-DB writes if one use case owns the transaction. |
| Manager update | Lock employee and manager/tree coordination rows; validate existence, status and no cycle with recursive query; update profile and append history. | Deterministic lock order avoids deadlocks; repeat cycle check after locks. Concurrent hierarchy rewrites must serialize. |
| Branch creation/status transition | Insert Branch and initial status-history row; or lock Branch, validate transition, update current status, append history and security/audit event. | Status changes do not cancel orders or mutate inventory/production automatically. Expected reopen is informational, not a scheduled implicit update. |
| Replace weekly hours | Lock Branch; validate timezone exists, complete proposed week, 24-hour/overnight form, and no overlap including adjacent weekdays; archive superseded rows and insert new set. | Whole schedule update is atomic; serialize admin updates by Branch. Recheck DST edge policy before accepting ambiguous local slots. |
| Add/modify special hours | Lock Branch and target local date plus any adjacent date affected by overnight interval; validate no CLOSED/OPEN conflict, no overlapping periods, and explicit precedence; archive/insert exception rows. | Adjacent-day lock/validation handles overnight segments; actor/reason and event recorded. Do not hardcode holidays. |

## Database versus application invariants

Database: PK/FK, unique code/user association, active default/primary/assignment uniqueness, date ordering, coordinate bounds/pairing, valid enum-like values, row shape, and RESTRICT deletion. Application transaction: resource ownership; role/branch grant consistency; manager cycles and active manager rule; cross-row employee/branch lifecycle; allowed branch-state transitions; whole-week recurrence overlap; local-time/DST ambiguity; explicit customer-confirmed branch choice; and lifecycle consequences for orders/stock/production. Some later invariants may be strengthened with PostgreSQL exclusion constraints/custom SQL after a deployed-version review.

## Future acceptance coverage

Before persistence work, test concurrent address-default changes, concurrent primary branch moves, duplicate employee onboarding/code generation, concurrent overlapping schedule writes, overnight special closure precedence, manager cycle races, staff termination with grants, branch archival with dependent rows, and historical order snapshots after address/profile edits. Tests should use independent database connections and a disposable PostgreSQL version matching deployment; none are implemented in Phase 4.3.
