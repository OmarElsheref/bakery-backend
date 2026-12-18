# Customers, Employees, and Branches Requirements Traceability

> **Source classifications are preserved.** A proposed schema does not approve or close an existing requirement or open question.

## Functional requirements

| ID | Existing class | Phase 4.3 design response | Open note |
| --- | --- | --- | --- |
| FR-CUS-001 | PROPOSED | CustomerProfile is a minimal one-to-one extension of Phase 4.2 User; no duplicate name/login/auth data. | Registration/profile boundary and retention need owner decisions. |
| FR-CUS-002 | PROPOSED | CustomerAddress stores multiple mutable saved destinations; active default is partial-unique and owner-scoped. | Required delivery fields, default fallback, archival, and order snapshot policy remain open. |
| FR-CUS-003 | DESIGN_DERIVED | Favorites are explicitly outside the 11 entities; Customer/Catalog feature owns them, with customer ownership checks. | No favorite table is added in this phase. |
| FR-CUS-004 | PROPOSED | No generic CustomerPreference table; language, consent, communications, and preferred branch have distinct owners. | Add only typed preferences after purpose/consent/access/retention/deletion are approved. |
| FR-ORG-001 | APPROVED | Branch represents an operating location inside one business. | No tenant/business/subscription identifier. Preserves ADR 001. |
| FR-ORG-002 | PROPOSED | Branch contains identity/contact/address/timezone/status; hours, special hours, and status history are separate entities. | Branch settings are excluded pending precise ownership; branch lifecycle values remain proposals. |
| FR-ORG-003 | PROPOSED | EmployeeProfile, Department, JobPosition, employment history, and EmployeeBranchAssignment model staffing. | Assignment multiplicity/approvals are open; a branch membership is not an authorization grant. |
| FR-ORG-004 | TBD | CustomerProfile can retain an optional preferred branch; current selection/confirmation belongs to Cart/Sales and order branch history. | OQ-ORG-001 defines discovery, explicit selection, fallback, and revalidation. |

## Business rules and workflows

| ID | Existing class | Design implication |
| --- | --- | --- |
| BR-CUS-001 | PROPOSED | Customer reads/changes only own profile and addresses except separately authorized administrative access. Owner is resolved from authenticated User, never trusted from request body. |
| BR-ORG-001 | APPROVED | Branches are locations of one business; no tenant topology. |
| BR-ORG-002 | PROPOSED | Shared product definitions and branch-specific inventory/availability remain with Catalog/Inventory; this phase does not choose price ownership. |
| BR-ORG-003 | PROPOSED | Staff branch scope is checked server-side; client branch IDs are untrusted. Active branch assignment and scoped grants are distinct conditions. |
| BR-ORG-004 | TBD | Branch selection, price, fulfillment, delivery, and production consequences are not resolved by this schema. |
| WF-002 / WF-003 | Existing customer registration/guest journey | Identity owns User creation; Customer owns CustomerProfile; guests are not persisted. Atomic profile creation must be coordinated without cross-module direct writes. |
| WF-016 / WF-021 | Proposed fulfillment/admin workflows | Saved address vs order snapshot, branch availability, role scope, approvals, and safe audit events remain owning-domain responsibilities. |

## Open questions affecting this design

| ID | Design impact |
| --- | --- |
| OQ-ORG-001 | Branch suggestions, preference, explicit selection, cart changes, and checkout revalidation. |
| OQ-ORG-002 | Branch price policy belongs to Catalog/Sales; no pricing table or behavior is proposed here. |
| OQ-ORG-003 | Multi-branch employment, transfer overlap, active assignment, approval, and branch-scoped grant relationship. |
| OQ-ORG-004 | Role policy and permission changes remain Phase 4.2/Identity-owned; employment position or branch membership grants nothing automatically. |
| OQ-ADM-001 | Dashboard staff, branch, schedule, and approval workflows may change actor/reason/history needs. |
| OQ-FUL-001..004; OQ-SALES-002 | Address requirements, branch availability, order snapshots, branch change, slots and fulfillment. |
| OQ-DATA-001 | Customer/address/employee/history/location retention, anonymization, deletion, and legal holds. |
| OQ-AUD-001/002 | Immutability, access, retention and independent approvals for high-risk profile, staff, assignment, and branch changes. |
| OQ-ID-004/006/007 | Identity session/account effects and authorization invalidation when employee status or grants change. |
| OQ-OPS-001/002 | Availability/performance, timezone data/runtime support, and recovery/backup expectations. |

## Relevant non-functional safeguards

NFR-SEC-001/003/004/005 guide deny-by-default scope, sensitive data minimization, key access, and secure storage. NFR-DATA-001/002 and NFR-TX-001 guide durable constraints, transactions, lifecycle, and testing. NFR-PERF-001/002 require query-driven indexes and representative schedule/roster query measurement. NFR-LOG-001/002 and BR-AUD-001 require existing structured logging to remain unchanged and sensitive business changes to emit safe audit facts through the future audit contract. No address, coordinates, recipient phone, employee note, or schedule details are written to logs by this design.

## Existing architecture consistency

Identity owns User and UserRoleAssignment. Customer owns its profile and saved addresses. Organization owns employee profiles, organizational hierarchy, branch membership, Branch, and hours. Sales owns selected cart/order branch and immutable delivery snapshots as proposed in [Phase 4.8](../cart-orders-pricing/README.md); Fulfillment owns zones/fees/slots/capacity; Catalog/Inventory/Production own their branch-scoped facts. No module writes another module's persistence records directly, and no unrelated schema is finalized here.

No requirement classification was changed and no OQ was closed by Phase 4.3.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.