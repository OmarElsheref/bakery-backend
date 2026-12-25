# ADR 004: Proposed Customer, Employee, and Branch Database Design

- **Status:** Proposed overall; the bounded Branch foundation recommendation FS-014–FS-016 is owner-approved within the Phase 5.6.1 record. This ADR is not Accepted; customer, employment, schedule and remaining branch policies are not approved by it.
- **Date:** 2026-12-13
- **Scope:** Phase 4.3 conceptual/logical model and illustrative physical design for Customer Management and Organization/Branches.
- **Decision owner:** Project owner (pending review).

## Context

**Phase 5.6.1 owner approval overlay:** The owner approved the Branch foundation field set and bilingual/timezone/lifecycle directions only, with required `nameEn` and `nameAr`. Exact branch status values, transitions and archive consistency remain open. Customer/employee profiles, membership, schedules and the broader Phase 4.3 design remain proposed. See the [owner record](../database/final-review/foundation-schema-owner-approval.md) and [final foundation specification](../database/final-review/foundation-schema-final-specification.md).

The project is a NestJS modular monolith with requirements, architecture, Phase 4.1 database standards, and the Phase 4.2 proposed Identity/Authorization design. PostgreSQL and Prisma are future target technologies; the repository has no executable Prisma schema, PostgreSQL connection, client, tables, or migration. Phase 4.2 defines a unified `User` principal and scoped `UserRoleAssignment`, while explicitly deferring customer/employee profiles and the Organization-owned `Branch` table.

The approved architecture is one business with multiple branches, without tenant IDs or SaaS subscription infrastructure. Customer profile/address data belongs to Customer Management. Employee, department, position, employment, branch membership, branch schedule, and lifecycle facts belong to Organization. Identity owns credentials, User account state, roles, permissions, and scoped grants. Business questions leave customer profile creation, address/default policy, branch selection, employee assignments and approvals, branch price/availability, schedule/DST behavior, retention, and audit review unresolved.

## Proposed decision

Document an 11-entity model:

1. `CustomerProfile` and `CustomerAddress`.
2. `EmployeeProfile`, `Department`, `JobPosition`, `EmployeeEmploymentHistory`, and `EmployeeBranchAssignment`.
3. `Branch`, `BranchWorkingHour`, `BranchSpecialHour`, and `BranchStatusHistory`.

The design principles are:

1. Link CustomerProfile and EmployeeProfile one-to-one to the existing Phase 4.2 User through unique FKs. A User may eventually hold both profiles; neither profile duplicates name/login identifiers/language/password/account status/roles. Employee status does not disable an unrelated customer profile.
2. Keep only one bounded optional customer preference (`preferred_branch_id`) on CustomerProfile. It is a saved preference, never a confirmed cart/order branch. Do not add a CustomerPreference key/value store, duplicate consent/communication settings, a customer code without an operational requirement, or derived order/loyalty totals.
3. Keep saved CustomerAddress mutable and customer-owned; order confirmation copies relevant values into an immutable Sales-owned order delivery snapshot in Phase 4.8. Default address is optional, customer-scoped, unique while active, and changed transactionally. If a default is archived without a chosen replacement, the proposed fallback is no default and explicit selection at checkout.
4. Store current employment facts on EmployeeProfile and append each state change to EmployeeEmploymentHistory in the same transaction. Employee codes, status/type candidates, history access, rehire rules, and cross-module revocation behavior remain proposals. No salary, national ID, bank, attendance, leave, or recruitment model is added.
5. Keep departments flat until hierarchy is required. Distinguish job positions from authorization roles; position, manager, and branch assignment never grant permissions.
6. Model multi-branch membership with history-bearing EmployeeBranchAssignment. Keep it distinct from Identity's UserRoleAssignment and from reporting-manager structure. For an active BRANCH-scoped grant, validate active employment and branch membership through an owning contract/coordinating use case under OQ-ORG-003/004.
7. Model Branch as a location in the one business with a unique code, bilingual display data, contact/address, coordinates, IANA timezone, lifecycle state, and archived actor/time. No tenant/business/subscription ID or permanently authoritative `is_open` flag is introduced.
8. Represent regular schedules as local weekday/time periods and date-specific closures/replacements separately. Use ISO weekday numbering, explicit full-day/overnight fields, deterministic exception precedence, and branch-local IANA zone resolution. Reject overlap within one transaction. DST ambiguity policy remains open.
9. Omit BranchSetting until a typed Organization-owned setting has an approved purpose; delivery/order intake, zones/fees/capacity, production, stock, catalog, pricing, and payment credentials remain with their own domains.
10. Use FKs/RESTRICT, local checks, unique partial indexes where supported, query-driven indexes, short transactions, and append-only history. Custom SQL/exclusion constraints and Prisma syntax must be assessed after versions are pinned.
11. Include illustrative Prisma fragments only as documentation. Do not create executable models or migrations in Phase 4.3.

Detailed proposals are in [Phase 4.3 documentation](../database/customers-employees-branches/README.md). Existing requirement classifications and OQ status remain unchanged.

## Alternatives considered

| Choice | Alternative | Reason for proposed direction | Cost or unresolved risk |
| --- | --- | --- | --- |
| Separate CustomerProfile/EmployeeProfile linked to User | Put customer/employment data directly on User | Keeps identity/authentication lean and allows one principal to have both independent domain profiles. | Cross-domain orchestration and lifecycle contracts require explicit design. |
| Save addresses apart from order snapshots | Orders retain an FK to mutable CustomerAddress | Editing a saved address must not rewrite confirmed historical fulfillment facts. | Snapshot has duplicated point-in-time values; exact Phase 4.8 fields/retention remain open. |
| CustomerPreference omitted; one preferred branch field | Generic JSON/key/value preference table | Avoids duplicate ownership, undefined purpose/retention, sensitive preferences, and weak schema validation. | New typed preferences require revisiting the model when approved use cases exist. |
| Current EmployeeProfile plus append-only change history | Effective-dated employment rows as the only source of truth | Keeps operational staff lookup simple and preserves change evidence atomically. | Every writer must update current state and history in one transaction; reconciliation tests will be needed. |
| Separate operational branch assignment and role grant | Branch membership automatically implies a role | Membership is an operational fact; permission grants require independent, auditable authority. | Effective authorization needs a cross-domain contract/transaction and explicit revocation policy. |
| Branch-owned local schedule with IANA zone | Store recurring UTC opening times or permanently set is_open | Local business hours follow branch wall time and timezone rules; current openness is derived. | DST overlaps/gaps and schedule overlap validation require owner policy and runtime rule data. |
| No generic BranchSetting | One arbitrary JSON settings blob | Maintains clear ownership and avoids storing catalog/order/fulfillment/payment truths in Organization. | A later concrete, typed branch-owned setting may require a new field/entity. |
| Flat Department catalogue | Self-referencing hierarchy or closure table | No current requirement justifies tree traversal or cycle controls. | If organizational hierarchy becomes a real requirement, the model must be extended. |

## Consequences

### Positive

- Customer data does not leak into Identity, and employee lifecycle remains distinct from authentication and RBAC.
- Customer address ownership, default selection, and historical order snapshots are distinct and reviewable.
- Employee branch membership, reporting structure, and authorization grant cannot be confused.
- Branch schedules encode local wall time and exception behavior rather than stale UTC or boolean availability.
- Cross-domain ownership is explicit for Catalog, Inventory, Procurement, Production, Sales, Finance, Fulfillment, Loyalty, Notifications, and Audit.
- Proposals trace to existing requirements and unresolved OQs without silently approving business rules.

### Negative and operational cost

- The model requires coordinated writes, append-only history access controls, and explicit lifecycle transitions.
- Default/primary uniqueness, manager-cycle prevention, and recurrent-hour overlap include concurrency-sensitive checks.
- Schedule calculation depends on a deployed IANA timezone ruleset and an unresolved DST ambiguity policy.
- Branch membership and active role grants must stay consistent through a coordinated use case; direct cross-module writes are prohibited.
- Field requiredness, employee-code generator, branch lifecycle, default fallback, and retention still need owner review.

## Open matters not decided by this ADR

This ADR does not decide customer profile creation timing/fields; customer-code need; address recipient phone/requiredness/default fallback; customer preferences; branch suggestion, confirmation, guest/cart behavior, or price/availability precedence; employee code format; employment type/status transitions, manager eligibility, multi-branch assignments, primary branch and approval rules; employee suspension/termination impact on Identity sessions/grants; department hierarchy; branch status transitions; opening-hour and holiday semantics; DST missing/repeated times; branch setting ownership; delivery, stock, production, or order-cancellation behavior; audit and data retention. See [open decisions](../database/customers-employees-branches/open-decisions.md), OQ-ORG-001..004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002, and relevant Fulfillment/Sales questions.

## Implementation and review

This ADR and its documents change documentation only. They do not add packages, application behavior, database configuration, executable Prisma models, migrations, tables, seeds, or records. Before persistence implementation, review every owner decision, settle cross-domain write/authorization contracts, pin PostgreSQL/Prisma/timezone data versions, and verify partial indexes, native temporal types, custom constraints, and concurrency under independent connections. Phases 4.4-4.12 now contain proposed designs and cross-domain review documentation; no executable schema or business behavior is implemented.

## References

- [Phase 4.3 customers, employees, and branches design](../database/customers-employees-branches/README.md)
- [Phase 4.2 identity and authorization design](../database/identity-authorization/README.md)
- [Phase 4.1 database standards and readiness](../database/README.md)
- [ADR 001: single business with multiple branches](001-single-business-architecture.md)
- [ADR 003: proposed identity and authorization schema](003-identity-authorization-schema.md)
