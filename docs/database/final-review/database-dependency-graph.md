# Database and module dependency graph

**Status: proposed dependency analysis.** A database FK edge, runtime module contract, transaction coordinator, and event consumer dependency are different things. A drawn association alone does not authorize one module to read or write another module's tables.

## Dependency layers

| Kind | Meaning | Example | Design rule |
|---|---|---|---|
| Foreign key | Stored row references another row | OrderItem to Order; ProductMedia to FileVersion | Add only when the referenced record is stable and migration ordering is acceptable. |
| Runtime contract | A use case obtains a decision or performs an owner command | Sales asks Inventory to reserve stock | Call the owning module's application contract; do not reach into its repository. |
| Transaction coordination | One local transaction protects invariants spanning records | Checkout creates order and reserves coupon under an approved consistency design | Keep the coordinator in the modular monolith and document lock order/idempotency. |
| Event dependency | A consumer reacts to a committed event | Notifications reacts to OrderConfirmed | Use the proposed outbox, versioned event, and consumer deduplication; delivery is at least once. |
| Optional/historical reference | Reference may be absent or intentionally not an FK | Audit resource type/id; provider identifier | Document why an FK is unavailable and how retention/reconciliation works. |

## Proposed FK dependency order

1. Identity principals and permission catalogue.
2. Organization branches and employee profiles, then branch-scoped role assignments that reference Branch.
3. Customer profiles and addresses.
4. Catalog definitions and product configuration; shared File/FileVersion can be staged before media/document associations.
5. Procurement references suppliers, branches, ingredients, and approval actors.
6. Inventory references ingredients, units, warehouses/locations, and operation actors; Procurement receipts and Production consumption create owner-mediated stock effects.
7. Production references recipes, product variants, branches, and Inventory item/lot identities.
8. Sales cart/quote/order records reference customer, branch, product/variant/configuration snapshots, and applicable owner results.
9. Finance and Fulfillment reference confirmed Sales facts and their own provider/capacity records.
10. Marketing, Engagement, Notifications, Support, Content, Audit, Outbox, Settings, and Privacy records integrate through owner IDs and explicit contracts; shared reliability/file/audit tables may be migrated earlier when a dependency requires them.

The [migration strategy](migration-strategy.md) translates this graph into expand-safe migration batches.

## Cross-domain runtime contracts

- Sales owns commercial quote/order totals and snapshots; it requests stock, coupon, payment, capacity, and loyalty decisions from owning domains.
- Inventory owns physical movement, reservation, availability, and reconciliation facts. Production and Procurement request stock effects; neither writes Inventory tables directly.
- Finance owns payment, allocation, refund, settlement, and cash records. A quotation deposit is a Finance allocation linked through Sales's accepted order boundary, not a second deposit balance.
- Organization owns Branch and employee placement. Identity owns Role, Permission, and grants. The first UserRoleAssignment branch FK is staged after Branch exists.
- File owns storage object/version/scan metadata; each consuming domain owns its attachment purpose and access policy.
- Audit captures business evidence; SecurityEvent captures security activity; StatusHistory captures a domain lifecycle; logs remain operational telemetry.
- Outbox owns durable event publication intent; job/attempt records own execution state. Neither is a replacement for a domain ledger.

## Circular and risky edges

Identity's UserRoleAssignment can be BUSINESS scoped without Branch and BRANCH scoped with a Branch FK. Resolve the dependency in staged migrations: create Identity core and global roles first, create Branch, then add/validate the nullable branch FK and enforce scope/branch consistency in the owner-approved migration and grant transaction. Do not make Branch depend on UserRoleAssignment.

Cross-domain invariants requiring a coordinator include checkout plus reservation, accepted quotation to order conversion, payment callback allocation, coupon redemption, loyalty redemption, production completion and stock output, and file finalization plus audit/outbox. Use one local database transaction where records share the database and a clear owning use case; use idempotent reconciliation for external effects.

## Architecture guardrails

Keep NestJS modular monolith boundaries. Domain modules expose application contracts and own persistence; no microservices, tenant IDs, Redis, message brokers, or distributed transactions are introduced. Branch is a business location scope, never a tenant key.

