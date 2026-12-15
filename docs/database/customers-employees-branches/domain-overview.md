# Customer, Employee, and Branch Domain Overview

> **Status: Proposed.** This design preserves source classifications and leaves open policies undecided.

## Existing design dependencies

- Phase 4.1 defines proposed PostgreSQL/Prisma naming, UUID, UTC, relationship, lifecycle, transaction, security, and readiness conventions. PostgreSQL and Prisma are not configured in the repository.
- Phase 4.2 defines a common `User`, identifier and account lifecycle, plus scoped `UserRoleAssignment`. It explicitly deferred the profile and `branches` targets now described here.
- ADR 001 approves one business with multiple branches and excludes tenant IDs. ADR 003 keeps identity and authorization ownership in Identity.
- The repository has no executable database schema, persistence adapter, feature modules for these domains, or database integration. These documents are design only.

## Ownership and concepts

| Domain | Owns | Does not own |
| --- | --- | --- |
| Identity and Access | User principal, authentication/account state, language preference, credentials, sessions, consent evidence, role grants | Customer profile/address or employment lifecycle facts |
| Customer Management | CustomerProfile, saved CustomerAddress, customer-owned-resource checks | Login/contact identifiers, password, consent ledger, notification delivery preferences, order snapshots |
| Organization and Branches | EmployeeProfile, employment state/history, department/position catalogues, employee branch membership, Branch and its schedule/lifecycle | Role definitions/grants, tenant identity, product/inventory/price/fulfillment policy |
| Sales/Orders | Cart-confirmed branch and immutable selected delivery/address snapshots as proposed in [Phase 4.8](../cart-orders-pricing/order-addresses-schema.md) | Mutable saved address source of truth |
| Fulfillment | Delivery zones, fees, slots/capacity, delivery or pickup availability | General branch identity, opening-hours master data |
| Identity and Access | Branch-scoped UserRoleAssignment and authorization decisions | EmployeeBranchAssignment membership facts |

Domains may reference stable keys and call public contracts. A Customer or Organization module must not write another module's records directly. A same-database orchestration can be atomic where the use case needs it, but transaction ownership and module write ownership must be explicit.

## Model and deliberate exclusions

The 11 entities are listed in [the dictionary](entity-dictionary.md). A `CustomerProfile` is one-to-one with `User`; an `EmployeeProfile` is independently one-to-one with `User`, so one person may hold both profiles when the owner approves it. A saved address belongs to a customer profile. The employee current row holds current employment attributes, while append-only `EmployeeEmploymentHistory` records each accepted change. Branch memberships are separately represented by `EmployeeBranchAssignment` and never imply a permission.

`CustomerPreference` is not a separate entity. `preferred_branch_id` is an optional preference on `CustomerProfile` because it is one bounded, queryable customer choice; user language belongs to `User`, contractual consent belongs to versioned `UserConsent`, and delivery/marketing communication preferences belong to Engagement/Notifications after that domain defines purpose and retention. Dietary/health preferences are not collected without an explicit approved use and privacy review.

`BranchSetting` is not a separate entity. There is no current list of stable Organization-owned settings that justifies a generic key/value or JSON table. Delivery/pickup modes, order acceptance, delivery fees/zones/capacity, production preparation, stock, catalog availability, pricing, provider configuration, and application secrets belong to their named future domains. A specific approved Branch-owned operational attribute may be added to `branches` or a typed extension after its owner is clear.

No `customer_code` is proposed: `customer_profiles.id` and the linked User already identify an account, and no requirement defines a customer-facing code or support workflow. If a human-readable code is later required, add a separately generated immutable code with a database unique constraint; never derive it from `MAX(code)+1` or recycle it after anonymization.

## Customer and branch selection

`CustomerProfile.preferred_branch_id` means a saved preference only, not the branch currently selected for a cart or order. Location-based suggestions may be computed without persisting precise location history. A branch suggestion is not confirmation. The user must explicitly confirm a branch; Sales/Cart should persist the selected branch in its own current cart context and revalidate it at checkout. Changing the branch before checkout triggers domain-owned item, price, stock, lead-time, and fulfillment revalidation; the system must not silently switch branches. A confirmed order retains its historical branch and delivery-address snapshot. These behaviors remain proposals under OQ-ORG-001, OQ-ORG-002, OQ-ORG-004, OQ-FUL-001..004, and OQ-SALES-002.

Guests can read public branch/catalog information without a persisted identity. Any guest cart/session persistence is outside this design.

## Employment and authorization boundary

Employment type/status values from the brief are proposed closed sets, represented as checked text/reference data rather than coupled to a database enum whose change requires a type migration. `EmployeeProfile.employment_status` is not `User.account_status`. Suspension or termination must block staff operations through an Organization employment check and coordinate revocation of relevant Identity role grants; it must not disable an unrelated customer profile or customer sign-in automatically. Existing customer role grants and User account state remain governed by their owners.

An active staff `UserRoleAssignment` with `scope_type = BRANCH` should require an active EmployeeProfile and matching active EmployeeBranchAssignment for that branch, subject to OQ-ORG-003/004. Business-wide grants require separate approval. Reporting-manager links only express organization structure and never grant permissions. Transfers update employee-branch facts and role grants in a coordinated use case; grant authority remains distinct from employment administration.

## Time, lifecycle, and data minimization

Use UTC `timestamptz` for event instants and local `date`/`time without time zone` for recurring branch schedules. Store an IANA timezone identifier on Branch and resolve future openings with both local date/time and that zone; a numeric offset alone cannot encode future rule changes. Daylight-saving gaps/repeated times need an explicit evaluation policy before availability code is built. Absence of weekly intervals means closed. Special hours override weekly intervals for their local date; a branch lifecycle restriction always blocks opening. No permanent calculated `is_open` flag is stored.

No salary, national-ID documents, bank details, attendance, leave, recruitment, delivery-zone, inventory, product-price, payment credentials, or precise customer location history is collected. Profile/address/employee history is personal data; retention, erasure, legal hold, and audit review remain open under OQ-DATA-001 and OQ-AUD-001/002. Historical order address/branch snapshots are owned by Sales and are not updated when a saved address changes.

## Trace and blockers

See [requirements traceability](requirements-traceability.md) and [open decisions](open-decisions.md). The most material blockers are OQ-ORG-001..004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002, plus legal/privacy review for employee and address data. None is closed by this proposal.
