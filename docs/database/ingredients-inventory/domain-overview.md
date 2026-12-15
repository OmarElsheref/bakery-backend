# Domain Overview and Existing Project Assessment

> **Status: Proposed design.** Checked against current project documents. Requirement classes and owner decisions remain unchanged.

## Existing project and dependencies

The repository documents NestJS/TypeScript modular monolith architecture, one business with multiple branches, unified identity and dynamic RBAC, branch scope, English/Arabic API responses, global validation and bilingual exceptions, structured request tracking/logging, security controls, Swagger, health/lifecycle infrastructure, and Vitest. This phase adds no API or runtime behavior.

Phase 4.1 proposes PostgreSQL/Prisma standards, UUID (UUIDv7 candidate), snake_case database names, exact decimal values, UTC instants, restrictive FKs, controlled archival and explicit transactions. Phase 4.2 owns User/RBAC; 4.3 owns Branch and EmployeeBranchAssignment; 4.4 owns Product/ProductVariant but not recipes or stock; 4.5 owns supplier, purchase revision, receipt, quality inspection and return facts. No executable Prisma schema, configured DB client, PostgreSQL connection, or migration exists. No standalone Phase 3.2 decision file was found in docs/decisions; unpublished decisions are not inferred.

Phase 4.5 forward refs now have proposed targets: SupplierIngredient → Ingredient and shared UnitOfMeasure; PurchaseOrderRevision → StockLocation; GoodsReceiptLot → authoritative InventoryLot; receipt/return source → InventoryOperation/StockMovement. Procurement retains receipt facts. Inventory alone owns lots after posting, balance, quality quantities, reservations and stock movement.

## Domain ownership

| Domain | Owns |
| --- | --- |
| Identity/RBAC | User, grants, permissions and branch scope; actor FKs and server-side authorization |
| Organization | Branch, employee assignment; Warehouse belongs to a real Branch |
| Product Catalog | Product/Variant, configuration and price; optional InventoryItem source |
| Procurement | Supplier, PO/revision, receipt/inspection/return source facts |
| Inventory | Ingredients, units, stock item, storage, lot, quality, balance, movement, reservations, valuation proposal, transfer, adjustment, count, waste, reorder and alert |
| Production (proposed Phase 4.7) | Recipe/version/BOM, batch facts and typed source operations; see [design](../recipes-production/README.md) |
| Sales/Finance/Fulfillment | Order/payment/accounting/delivery facts; no duplicated finance or order ledger here |
| Audit/Notifications/Analytics | Future audit, delivery and reporting projections |

## Design decisions

1. InventoryItem has an explicit Ingredient or ProductVariant source FK and exactly-one-source discriminator constraint; no unconstrained type/ID pair.
2. StockBalance grain is item + location + optional lot + quality state. Quality belongs to a quantity segment, allowing partial rejection.
3. StockMovement has an immutable operation header plus signed entries. Transfers/reclassification use balanced pairs; reservation changes reserved quantity only.
4. StockBalance is a transactional read/write projection reconciled against immutable entries.
5. Typed source rows reference one unique InventoryOperation and movements; this supplies idempotency without generic source IDs.
6. Moving weighted average is a costing candidate only. Currency, valuation scope, tax and landed cost remain open.

## Consequences and dependencies

Only physically stocked ProductVariants receive an InventoryItem; made-to-order items do not create phantom finished stock. Phase 4.7 preserves this subtype contract, so semi-finished output currently requires a concrete stockable ProductVariant. Supporting internal non-catalog subassemblies would require a separately reviewed Phase 4.6 extension. Availability is derived; it is not copied onto catalog records.

OQ-INV-001..006, OQ-PROC-002, OQ-PROD-001..004, OQ-FIN-001/002, OQ-ORG-003, OQ-AUD-001/002 and OQ-DATA-001 affect implementation. Recipe/Production has a proposed Phase 4.7 design and Sales has a proposed [Phase 4.8 design](../cart-orders-pricing/README.md); Finance, Notifications and central Audit schemas remain future. Cross-domain FKs and transaction deployment model remain contracts, not completed schema.

Future Inventory module should use current DTO validation, bilingual errors, request ID/logger, Swagger and health behavior. A branch ID in a request is not authority. Cost reads need separate scoped permissions from quantity reads.

## Authorization, security and audit

Proposed permission keys use existing Identity dynamic RBAC and are always checked with branch scope and current employee assignment:

| Capability | Candidate permission |
| --- | --- |
| Ingredient/category management | inventory.ingredient.read / inventory.ingredient.manage |
| UOM and conversion management | inventory.unit.read / inventory.unit.manage |
| Warehouse and location management | inventory.warehouse.manage / inventory.location.manage |
| Quantity and lot reads | inventory.quantity.read / inventory.lot.read |
| Confidential valuation | inventory.cost.read / inventory.cost.history.read |
| Lot quality/disposition | inventory.quality.review / inventory.quality.release |
| Reservation actions | inventory.reservation.read / inventory.reservation.manage / inventory.reservation.release |
| Transfer request/approval/dispatch/receive | inventory.transfer.create / inventory.transfer.approve / inventory.transfer.dispatch / inventory.transfer.receive |
| Adjustment and count | inventory.adjustment.create / inventory.adjustment.approve / inventory.count.create / inventory.count.review / inventory.count.approve |
| Waste and alert | inventory.waste.report / inventory.waste.approve / inventory.waste.dispose / inventory.alert.read / inventory.alert.manage |

Names are proposals, not seeded permissions. User-selected Branch is checked against resource ownership at each endpoint; source and destination transfer scope are checked independently. Separation of duties applies to approval-sensitive operations once OQ-AUD-002 policy is approved. Physical quantity access does not imply cost access. Keep supplier contact data/evidence and cost out of public responses, routine logs and unauthorized reads.

Business history retains actor, action, target, branch, occurred/posted time, reason, source operation, before/after or signed delta, and correlation/request reference where useful. Immutable StockMovement is operational evidence, not a substitute for centralized Audit events. Pino logs remain separate and must not contain secrets, raw payment details, full request payloads or sensitive supplier data. Retention/deletion/legal hold remain OQ-AUD-001/OQ-DATA-001; no period is invented.

## Cross-domain dependencies

| Dependency | Inventory contract | Owner / gate |
| --- | --- | --- |
| Identity and RBAC | User actor FK, permission/scope check | Phase 4.2; no local grant tables |
| Branch and employees | Branch FK, Warehouse scope, employee assignment check | Phase 4.3; OQ-ORG-003 |
| Product catalog | Optional ProductVariant source, fulfillment mode read | Phase 4.4; OQ-PROD-001 |
| Procurement | Accepted GoodsReceipt/lot and PurchaseReturn typed operations | Phase 4.5; OQ-PROC-002 |
| Recipes | Ingredient/UOM references and conversion snapshots | Proposed Phase 4.7; OQ-PROD-002, OQ-INV-006 |
| Production | Reservation, lot-specific consumption/output and genealogy operation | Proposed [Phase 4.7](../recipes-production/README.md); OQ-PROD-001..004 |
| Sales and orders | Ready-made reservation, issue, cancel/release source | Proposed [Phase 4.8 Sales design](../cart-orders-pricing/README.md); policy OQ-INV-001/002 remains open |
| Finance | Acquisition-cost basis, supplier credit, landed cost and accounting currency | Finance owner; OQ-FIN-001/002/007 |
| Fulfillment | Branch/use date, finished-item allocation and handoff | Future Fulfillment design |
| Notifications | Receives alert events through contract; no delivery in Inventory | OQ-ENG-002 |
| Audit | Receives sensitive-action evidence; no local audit platform duplication | OQ-AUD-001/002 |
| Analytics | Reads reconciled projections/ledger views; no operational writes | Reporting design later |

**Sources:** business requirements/rules/workflows/NFR/open questions; Phase 4.1–4.5 docs and ADRs 001–006; architecture documents.
