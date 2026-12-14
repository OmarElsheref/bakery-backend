# Inventory Reservation Integration

Production references Phase 4.6 StockReservation; it creates no parallel stock hold or availability counter. One reservation may be typed to the ProductionOrder and contain one Inventory StockReservationItem per required InventoryItem. Inventory allocates eligible lot/location balances using its FEFO/FIFO strategy and records StockReservationAllocation rows.

Approval/reservation timing depends on OQ-PROD-001 and Inventory OQ-INV-001..003. At reservation, revalidate exact recipe version/config, branch, use time, eligible quality/expiry and scaled quantities. Reserve ingredient inputs and resource capacity as separate systems with one production approval coordinator; a partial failure compensates/releases the successful side idempotently. Do not hold DB locks while calling a remote service.

At issue, ProductionBatchInputMovement references the exact reservation allocation and Inventory MovementEntry. Inventory consumes reserved and physical stock once. Partial issue consumes only the matching part; unused amount remains reserved until release/expiry. Extra material needs a new authorized Inventory allocation. Cancellation/failure releases unused allocation; already consumed inputs remain in history. Reservation expiry must not be extended by retry. Unique source operation/idempotency protects repeated requests.

Stock and capacity reservations can diverge after crashes; reconcile Production state with Inventory reservation and resource-allocation records using typed source IDs. Do not mark materials ready from a stale report. Trace FR-INV-005, FR-PROD-002/004, BR-INV-005/006, WF-011/012, NFR-CONC-001/TX-001/IDEMP-001.
