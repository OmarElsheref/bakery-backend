# Production Integration — Phase 4.7 Proposal

> **Status: typed forward contract.** The detailed conceptual/logical proposal is in [Recipes and Production](../recipes-production/README.md); no executable schema exists.

RecipeVersion and its ingredient/output records reference InventoryItem and shared UnitOfMeasure. Recipe quantities preserve conversion version and exact base quantities. ProductionOrder/Batch facts are owned by Production. Batch inputs/outputs link exact Inventory MovementEntry rows; inventory movement remains authoritative for physical quantities. The [transaction design](../recipes-production/transaction-boundaries.md) defines same-database atomicity and future outbox/reconciliation if domains separate.

Production reservations use Phase 4.6 StockReservation/StockReservationAllocation. Actual issue consumes physical and reserved quantity exactly once; returns add a typed movement; unused allocation is released. FEFO/expiry/quality eligibility is checked by Inventory at reserve and consume. A consumed semi-finished InventoryItem is not expanded into its child recipe during execution.

ProductionBatchOutput references an InventoryItem, InventoryLot, destination StockLocation and unique movement entry. Inspection and Inventory quality disposition are separate; only an authorized Inventory release makes quantity AVAILABLE. Cost history stays Inventory-owned; Production supplies cost evidence and Finance/Inventory determine valuation/finalization. InventoryWasteRecord remains the disposal ledger; production loss already included in consumed input is not deducted twice.

Lot genealogy connects receipt lot -> Inventory lot -> batch input -> batch -> output lot -> transfer and proposed [Phase 4.8 Sales OrderItem](../cart-orders-pricing/order-items-schema.md). Production owns recipe/rework linkage; Inventory owns lot movements/custody. OQ-PROD-001..004, OQ-INV-002/004/005/006 and executable cross-domain schemas remain open. See Phase 4.7 [traceability](../recipes-production/requirements-traceability.md) and [open decisions](../recipes-production/open-decisions.md).
