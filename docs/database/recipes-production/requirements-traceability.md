# Requirements Traceability

Statuses below reproduce the source registers; this document does not approve or reclassify requirements. Design classifications: `APPROVED` only when the source is approved; `DESIGN_DERIVED` is an implication of a requirement; `PROPOSED` is a reviewable model choice; `TBD` remains unresolved.

| Source | Source title / status | Phase 4.7 treatment |
| --- | --- | --- |
| FR-PROD-001 | Define recipes, ingredient requirements, units, yield and versions - PROPOSED | Recipe, RecipeVersion, BOM, outputs, conversions |
| FR-PROD-002 | Record planned/actual consumption, output, waste, responsible batch - PROPOSED | Orders, batch inputs/outputs, Inventory movements, waste links |
| FR-PROD-003 | Calculate estimated/actual production costs from traceable source - PROPOSED | Estimate snapshots, cost entries/summary and valuation boundary |
| FR-PROD-004 | Distinguish ready-made vs made-to-order behavior - PROPOSED | Explicit types and Inventory/Sales integration; policy remains open |
| FR-PROD-005 | Recipe effective timing/order pinning/rework/yield handling - TBD | Explicit blockers; draft lifecycle proposal only |
| BR-PROD-001 | Released recipe has item/unit/yield/product-size context - PROPOSED | Immutable version and typed output/input relations |
| BR-PROD-002 | Planned/actual input, output, yield variance and waste are separate - PROPOSED | Separate append-oriented records and formulas |
| BR-PROD-003 | Batch recipe version remains identifiable - PROPOSED | Exact version FK and no content rewrite |
| BR-PROD-004 | Estimate and actual cost distinguished/traceable - PROPOSED | Separate estimate/entry tables and snapshots |
| BR-PROD-005 | Explicit ready-made/MTO behavior - PROPOSED | Typed source and no phantom stock; policy open |
| BR-PROD-006 | Rework/substitution/partial batch/yield/release approval - TBD | Bounded proposal; owner must decide |
| FR-INV-001 | Ingredient/item identity - APPROVED | InventoryItem exact subtype; no duplicate definition |
| FR-INV-002..007 | Units, locations, movements, lots, reservations, alerts - PROPOSED | Phase 4.6 contracts referenced |
| FR-INV-008 / BR-INV-012 | Inventory costing method/treatment - TBD | No valuation method assumed |
| BR-INV-001..011 | Location stock, movement, nonnegative, FEFO, reservations, concurrency, transfer, receipt, UOM, waste and alert rules - PROPOSED | Integrate at Inventory-owned boundary |
| FR-CAT-004 | Dynamic size/filling/add-on/inscription choices - DESIGN_DERIVED | Map only approved production-affecting choices |
| FR-CAT-008 | Option cardinality/compatibility/pricing/snapshot policy - TBD | Exact Catalog configuration FK; policy stays open |
| BR-PRC-002/003/004 | Configured option validity/cardinality and versioned price basis - PROPOSED | Exact Catalog configuration/value IDs are inputs; Production rules do not own price |
| BR-PRC-005/006 | Historical option/price snapshot and exact monetary arithmetic - PROPOSED | Sales snapshot remains owner; Production stores only execution details needed |
| BR-PRC-007 | Add-on pricing basis - TBD | Production does not calculate or duplicate price |
| FR-SALES-002 | Add configured product to cart - DESIGN_DERIVED | Catalog selection can be referenced from the proposed [Phase 4.8 cart](../cart-orders-pricing/cart-items-schema.md) |
| FR-SALES-003..005 | Cart persistence/revalidation/history - PROPOSED | Phase 4.8 proposes quote/OrderItem snapshots; Production pins only execution-relevant accepted config |
| FR-SALES-007 | Cart/order expiry/cancel/release policy - TBD | Do not decide in Production |
| BR-SALES-002..005 | Server revalidation, payment/order separation, historical option snapshot, retry idempotency - PROPOSED | Production accepts a typed source to proposed Sales OrderItem, while Finance still owns payment |
| FR-FUL-001/002 | Delivery/pickup and capacity slots - PROPOSED | Production output feeds readiness, Fulfillment owns promise |
| FR-FUL-003 | Branch/fulfillment reassignment after checkout - TBD | No branch-change behavior is assumed |
| FR-ORG-003 / BR-ORG-003 | Employee branch assignment and staff branch scope - PROPOSED | Membership and Identity permission both checked |
| WF-010/011/012/015 | Recipe versioning, production consumption, MTO, readiness - PROPOSED | Covered by lifecycle/order/batch contracts |
| NFR-DATA-001/002, CONC-001, TX-001, IDEMP-001, TEST-001 | Integrity/history/concurrency/atomicity/retry/test coverage - PROPOSED | FKs, unique source keys, locks, recovery paths; no new tests are added here |
| NFR-SEC-001/003/004, LOG-002 | Least privilege, branch scope, privacy, audit - PROPOSED | Existing RBAC and separate audit contract |

## Open source questions

- OQ-PROD-001..004: fulfillment behavior; recipe release/version application; scheduling; capacity.
- OQ-INV-001..006: reservation, quality/expiry, adjustment, costing, UOM/rounding.
- OQ-CAT-001..003, OQ-SALES-001..003, OQ-FUL-001..004, OQ-CUSTOM-001..004: configuration/quote/order/fulfillment snapshots and lifecycle.
- OQ-FIN-001..007: currency, tax, payments/refunds/costing and financial treatment; OQ-AUD-001/002 and OQ-DATA-001 retention/audit.
- OQ-ORG-003/004: branch assignments and authorization scope.

Trace source requirements to `docs/business/functional-requirements.md`, `business-rules.md`, `business-workflows.md`, `non-functional-requirements.md` and `open-questions.md`. Existing source status always takes precedence. Existing DEC-001..007 remain approved records for their stated scope; ADR 008 is proposed only.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.