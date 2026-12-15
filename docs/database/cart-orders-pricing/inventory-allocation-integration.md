# Inventory Allocation Integration

`OrderInventoryAllocation` is a typed Sales-side link/projection for order item, InventoryItem, StockReservation, optional StockReservationAllocation/InventoryLot, requested/reserved/consumed-or-fulfilled/released exact quantity, unit, allocation state and source operation. Inventory's StockReservation and StockMovement remain authoritative. Sales never increments balances, creates movement rows directly or maintains a duplicate stock ledger.

Ready-made units reserve finished ProductVariant InventoryItem stock. Made-to-order output reserves ingredients/capacity via Production; do not reserve finished goods that do not exist. Hybrid allocation is unresolved. Partial reservation and reallocation retain individual Inventory references. The order-level link may point to multiple reservations/lot allocations as Inventory confirms; quantity and unit must match Inventory's exact conversion contract. Unique source operation/resource link ensures idempotent requests.

Cancellation/expiry releases only unconsumed reservation through Inventory. Fulfillment consumption is a typed Inventory command. Returned food goes to an explicit quality/quarantine disposition and is not automatically available. Trace FR-INV-005, BR-INV-002/005/006, FR-SALES-004, NFR-CONC-001/TX-001/IDEMP-001; OQ-INV-001..006 and OQ-PROD-001.
