# Requirements and Decision Traceability

> **Source classifications below are copied from current registers.** Schema proposals do not promote PROPOSED/TBD requirements to APPROVED. Identifiers and titles were checked against business docs.

## Functional requirements

| ID / source title | Source status | Phase 4.6 trace and unresolved impact |
| --- | --- | --- |
| FR-INV-001 — Inventory scope includes ingredients, raw materials, recipes, finished products, purchasing, and production | APPROVED | InventoryItem spans ingredients and stockable variants; recipes/production stay future-owned |
| FR-INV-002 — Track quantities by branch and stock location, with compatible units of measure and explicit conversions | PROPOSED | Warehouse/location, balance grain, shared UOM and exact conversion |
| FR-INV-003 — Record immutable/auditable stock movements for receipts, consumption, transfers, waste, reservations, release, and adjustments | PROPOSED | Operation registry, immutable signed entries, compensating reversal |
| FR-INV-004 — Track batches and expiration dates for perishable goods and recommend FEFO consumption where valid | PROPOSED | InventoryLot, quality-segment balance and FEFO; expiry policy open |
| FR-INV-005 — Define reservation and release behavior for orders/custom production; prevent overselling under concurrency and negative stock unless policy authorizes | PROPOSED | Reservation/allocation state, guarded transactions; timing/exception open |
| FR-INV-006 — Support branch-to-branch transfer with source/destination, quantities, custody/receipt confirmation, and reconciliation | PROPOSED | Transfer, dispatch, receipt, transit and conservation |
| FR-INV-007 — Surface low-stock alerts based on configurable thresholds and branch/location | PROPOSED | Reorder rule and deduplicated alert state |
| FR-INV-008 — Decide costing, reservation timing/expiry, negative-stock authority, conversion rounding, and stocked vs made-to-order per item | TBD | MWA, reservation, exception, rounding and fulfillment are proposals only |
| FR-PROC-001 — Maintain suppliers and supplier-specific item/pricing history | PROPOSED | Phase 4.5 remains owner; supplier mapping now targets Ingredient/UOM |
| FR-PROC-002 — Create purchase orders with lines, expected qty/cost, branch/receiving location, auditable lifecycle | PROPOSED | Phase 4.5 retains PO; receiving location FK resolves to StockLocation |
| FR-PROC-003 — Record PO goods receipts and pass accepted quantities through controlled operation | PROPOSED | Typed idempotent InventoryOperation; only final accepted quantity eligible |
| FR-PROC-004 — Preserve purchasing history and distinguish ordered, received, rejected, outstanding | PROPOSED | 4.5 immutable receipt remains; inventory effects do not replace it |
| FR-PROD-001 — Define recipes with ingredient requirements, units, expected yield, versions | PROPOSED | Ingredient/UOM are future recipe references; schema remains 4.7 |
| FR-PROD-002 — Record planned/actual ingredient consumption, output, waste, responsible batch | PROPOSED | Future Production source operations to Inventory ledger; do not duplicate batch model |
| FR-PROD-003 — Calculate estimated/actual ingredient/production costs from traceable source | PROPOSED | Inventory cost snapshots; accounting and cost method open |
| FR-PROD-004 — Distinguish ready-made finished stock from made-to-order production | PROPOSED | ProductVariant remains owner of fulfillment classification; only stocked variants have item |
| FR-PROD-005 — Decide recipe effectiveness, open-order pinning, rework/yield variance | TBD | Phase 4.7 proposes immutable version pins and append-only rework/yield facts; owner decision remains a blocker |

## Business rules

| ID / title summary | Source status | Design mapping |
| --- | --- | --- |
| BR-INV-001 branch/location stock, no aggregate replacing location | PROPOSED | Balance grain; totals derived |
| BR-INV-002 traceable movement source/destination/reason/qty/unit/actor/time/operation | PROPOSED | Operation/header/entry snapshot |
| BR-INV-003 no negative by default; exception permission/reason/audit | PROPOSED | Checks and locked conditional writes; exception disabled |
| BR-INV-004 applicable lot/expiry and FEFO when valid | PROPOSED | Lot/quality/expiry-at-use allocation |
| BR-INV-005 explicit reservation/release and expiry policy | PROPOSED | Reservation lifecycle; OQ still open |
| BR-INV-006 concurrency prevents oversell | PROPOSED | Row lock/conditional update, idempotency |
| BR-INV-007 separate transfer dispatch and receipt | PROPOSED | Transit conservation |
| BR-INV-008 receipts reconcile PO; discrepancies reason/permission | PROPOSED | Procurement contract, source remains Phase 4.5 |
| BR-INV-009 compatible units and approved precision/rounding | PROPOSED | Versioned exact factors; no silent rounding |
| BR-INV-010 distinct waste, spoilage, expiry and adjustment movements | PROPOSED | Separate records/reasons and movement types |
| BR-INV-011 configurable branch/location low-stock threshold | PROPOSED | ReorderRule and Alert; delivery open |
| BR-INV-012 choose costing and supplier/landed-cost/waste treatment | TBD | MWA candidate only |
| BR-PROD-001 released recipe uses ingredient/unit/yield/product-size | PROPOSED | Proposed Phase 4.7 RecipeVersion, BOM and output relations |
| BR-PROD-002 planned/actual consumption, output, yield variance, waste distinct | PROPOSED | Proposed typed batch facts and Inventory operations; no duplicate waste deduction |
| BR-PROD-003 recipe version remains identifiable | PROPOSED | Proposed immutable RecipeVersion pin on order item/batch |
| BR-PROD-004 estimated vs actual cost traceable | PROPOSED | Proposed separate estimate, cost entry and valuation boundary |
| BR-PROD-005 ready-made vs made-to-order behavior explicit | PROPOSED | ProductVariant signal + InventoryItem and proposed Production type; actual policy open |
| BR-PROD-006 rework/substitution/partial batches/yield/release approval | TBD | Bounded Phase 4.7 proposal; owner decision remains a blocker |
| BR-AUD-001 sensitive changes include actor/action/target/branch/time/reason; exclude secrets/payment details | PROPOSED | Actor, scope, reason snapshots and Audit forward contract |

## NFR, workflow and open-question trace

| Source | Classification | Mapping |
| --- | --- | --- |
| NFR-TX-001 — transaction boundaries/recovery | PROPOSED | Atomic operation+entries+balances+source status/outbox |
| NFR-CONC-001 — prevent concurrent duplicate/oversell | PROPOSED | Deterministic row locks/guarded updates/unique constraints |
| NFR-IDEMP-001 — retry deduplication | PROPOSED | Unique operation, source and idempotency keys |
| WF-005 Shopping cart and checkout | Authentication gate APPROVED; checkout mechanics PROPOSED | Inventory check/reserve integrated only by approved policy |
| WF-009 Goods receipt and inventory update | PROPOSED | Exact 4.5 source receipt plus 4.6 controlled posting |
| WF-011 Production and ingredient consumption | PROPOSED | Future recipe/batch, reservation and stock operations |
| WF-012 Made-to-order production | PROPOSED | Ingredient/capacity reservation; no phantom output |
| WF-013 Stock transfer between branches | PROPOSED | Dispatch/transit/receipt/reconcile |
| WF-014 Expired inventory and waste | PROPOSED | Exclusion, quarantine, separate disposal |
| OQ-INV-001 Reservation timing | OPEN | Cart, payment attempt, cash confirmation decision |
| OQ-INV-002 Reservation expiry and release | OPEN | Hold length, confirmed expiry, cancellation/release |
| OQ-INV-003 Overselling and negative inventory exceptions | OPEN | Authority and scope; negative disabled in proposal |
| OQ-INV-004 Expiry, waste, stock adjustment approvals | OPEN | Quality, date, threshold, quarantine and approver |
| OQ-INV-005 Inventory costing method | OPEN | Cost method, scope, price/landed cost, waste |
| OQ-INV-006 Units and conversions | OPEN | Base units, package/density conversions, scale/rounding |
| OQ-PROC-002 Partial/substituted/discrepant goods receipt | OPEN | Direct receipt, tolerance, substitution/disposition |
| OQ-PROD-001 Ready-made vs made-to-order behavior | OPEN | Product variant fulfillment and inventory policy |

## Design classifications

**DESIGN_DERIVED (not source policy):** one stock balance grain; quality state at quantity segment; single explicit InventoryItem source; operation+signed entry; projection reconciled to ledger; typed integration FK; transit quantity conservation. **PROPOSED:** MWA, 15-minute temporary hold, all-or-nothing multi-line reservation, quality state list and candidate states, branch-scoped warehouse, dynamic RBAC permission names. **TBD/OPEN:** every source item above remains unresolved. No phase document changes the source register.

## Existing approved business decisions reviewed

| Decision | Source status | Phase 4.6 treatment |
| --- | --- | --- |
| DEC-001 customer-facing brand is The Batter Half & Co. | APPROVED | Brand is not duplicated in inventory naming/keys |
| DEC-002 one business with multiple branches; not multi-tenant SaaS | APPROVED | Branch relationships only; no tenant ID |
| DEC-003 customer application and full Admin Dashboard | APPROVED | Inventory design supports admin use but creates no UI/API |
| DEC-004 guests browse public content/products only | APPROVED | No guest stock mutation or private location/cost endpoint |
| DEC-005 authentication required for cart/checkout/orders/favorites/loyalty | APPROVED | Future reservation commands require authenticated/authorized source workflow |
| DEC-006 inventory scope includes ingredients, materials, recipes, finished products, purchasing and production | APPROVED | Full Inventory scope retained; detail and costing/quality policies remain proposals/TBD |

These decisions remain authoritative. In particular DEC-006 approves the domain scope, not MWA, FEFO parameters, reservation timing, negative stock, unit precision, or approval authorities. Classifications are source-faithful; OPEN business questions remain OPEN and are not relabeled TBD or APPROVED.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.