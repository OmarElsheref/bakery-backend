# Ingredients and Inventory Database Design — Phase 4.6

> **Status: proposed design for owner review.** Documentation only. PostgreSQL/Prisma are future targets, not configured here.

This phase defines ingredients, stockable items, units/conversions, warehouses/locations, lots/quality, balances, movements, reservations, costing, transfers, adjustments, counts, waste, expiry, reorder and alert state. It resolves Phase 4.5 refs using Inventory-owned entities without duplicating Supplier, PO, receipt, return, Product or ProductVariant. It reuses Phase 4.2 User/RBAC and Phase 4.3 Branch.

The architecture remains one business with branches and dynamic RBAC. Recipe/Production has a proposed Phase 4.7 design and Sales, Finance/Fulfillment, Notifications and central Audit have proposed designs in Phases 4.8-4.11; Analytics remains a reporting concern mapped to roadmap Phase 28. All are documentation only; payment and inventory policies and runtime behavior remain open/unimplemented.

Proposed **31 Inventory-owned entities**: IngredientCategory, Ingredient, UnitOfMeasure, UnitConversion, IngredientUnitConversion, InventoryItem, Warehouse, StockLocation, InventoryLot, StockBalance, InventoryOperation, StockMovement, StockMovementEntry, StockReservation, StockReservationItem, StockReservationAllocation, InventoryCostHistory, StockTransfer, StockTransferItem, StockTransferDispatch, StockTransferDispatchItem, StockTransferReceipt, StockTransferReceiptItem, StockAdjustment, StockAdjustmentItem, InventoryCount, InventoryCountItem, InventoryCountRecount, InventoryWasteRecord, InventoryReorderRule and InventoryAlert. See [entity dictionary](entity-dictionary.md); cross-domain entities are not counted.


- [Overview](domain-overview.md), [categories](ingredient-categories-schema.md), [ingredients](ingredients-schema.md), [unified items](inventory-items-schema.md)
- [Units](units-of-measure-schema.md), [conversions](unit-conversions-schema.md), [warehouses](warehouses-schema.md), [locations](stock-locations-schema.md), [lots](inventory-lots-schema.md)
- [Quality](inventory-quality-states.md), [balances](stock-balances-schema.md), [movements](stock-movements-schema.md), [reservations](stock-reservations-schema.md), [lifecycle](reservation-lifecycle.md), [allocation](allocation-strategies.md)
- [Costing](inventory-costing.md), [transfers](stock-transfers-schema.md), [transfer receipts](transfer-receipts-schema.md), [transfer lifecycle](transfer-lifecycle.md), [adjustments](stock-adjustments-schema.md), [counts](inventory-counts-schema.md), [count lifecycle](inventory-count-lifecycle.md)
- [Waste](waste-management-schema.md), [expiry](expiration-management.md), [reorder rules](reorder-rules-schema.md), [alerts](inventory-alerts-schema.md), [Procurement](procurement-integration.md), [Production](production-integration.md), [Sales/Fulfillment](sales-integration.md), [reporting](inventory-reporting.md), [examples](business-examples.md)
- [Entity dictionary](entity-dictionary.md), [ERDs](ingredients-inventory-erd.md), [constraints](constraints-and-indexes.md), [transactions](transaction-boundaries.md), [Prisma examples](proposed-prisma-models.md), [traceability](requirements-traceability.md), [open decisions](open-decisions.md), [ADR 007](../../decisions/007-ingredients-inventory-architecture.md)

Every example is illustrative. This proposal approves no accounting policy, quality limit or legal requirement.

### Phase 4.9 forward reference

Fulfillment coordinates availability using the existing Inventory StockReservation and StockReservationAllocation contract; it creates no stock balance, movement or reservation ledger. Failed delivery, cancellation and return require an authorized Inventory disposition and do not automatically restock perishable goods. Finance owns payment/refund facts; Inventory valuation is not inferred from cash or provider settlement. See [Phase 4.9](../payments-fulfillment/README.md); OQ-INV-001..006 and OQ-FUL/FIN/Sales questions remain open.

### Phase 4.10 forward reference

Rewards that deliver a Catalog product must query and reserve availability through Inventory-owned commands; Marketing stores reward identity/eligibility, not stock counts or movements. Coupon and points discounts do not change inventory. Gift-card value is non-stock stored value and does not enter Inventory valuation. Reward availability and reservation timing remain subject to OQ-INV-001..006, OQ-MKT-005, and OQ-SALES-002. See [Phase 4.10](../marketing-loyalty/README.md).

### Phase 4.11 forward reference

Custom Creation feasibility snapshots may reference Inventory item/availability responses, but Inventory alone owns stock, quality, reservation, lot, and movement facts. A feasibility snapshot is not a reservation; after accepted Sales order and authorized release, use Inventory's normal idempotent owner command. Do not store customer dietary notes or inferred allergen safety as stock attributes. OQ-INV-001..006, OQ-CUSTOM-002..004, OQ-PROD-003/004, and OQ-DATA-001 remain open. See [Phase 4.11 feasibility integration](../content-notifications-audit/production-feasibility-integration.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.
