# Procurement and Inventory Integration Boundary

> **Status: Proposed contract and transaction boundary.** Phase 4.6 owns the Inventory schema; no balances, stock movements or repositories are created here.

## Handoff rules

1. Purchase request, approval, revision, supplier commitment, expected delivery and invoice matching do not increase stock.
2. GoodsReceipt records physical delivered quantity and evidence. QualityInspection records accepted/rejected/pending result. Only final accepted quantity with valid compatible-unit conversion is eligible for posting.
3. Rejected, expired, damaged, wrong, unapproved substitute, and pending-inspection quantities remain unavailable. Inventory chooses quarantine location/state and any write-off/adjustment path.
4. Procurement sends an idempotent receipt-posting command with receipt/line/lot IDs, accepted quantity, exact unit/base conversion snapshot, branch, StockLocation, supplier lot/expiry, cost reference, source PO revision and audit actor. Inventory owns stock movements, InventoryLot, current balance and reservations.
5. Inventory returns durable movement/lot IDs and posting outcome. `GoodsReceipt.posting_status` and reference are changed atomically with those facts when both owners share the same PostgreSQL transaction boundary. If not, use a transactional outbox/retry contract and idempotent consumer.
6. A repeated posting key returns the original movement result; it never creates a second increase. A failed external/posting attempt remains retryable; a posted receipt is immutable. Corrections use explicit reversals/replacements under Inventory policy.

## Atomicity, idempotency and ownership

The preferred future modular-monolith design is one short database transaction covering: lock PO line and receipt item/lot; verify the receipt is unposted, inspection is final, accepted quantity/cumulative limit is valid and unit conversion matches the committed revision; create/link Inventory lot and movement; update inventory balance projection; mark receipt posted with unique idempotency/movement references; append audit evidence. Do not hold a DB transaction open while calling suppliers, storage, or remote services. If Inventory and Procurement cannot share an atomic transaction, record an outbox event in the receipt transaction and process it with an idempotent Inventory consumer plus reconciliation. The exact design depends on Phase 4.6 architecture.

Inventory is authoritative for stock by branch/location, lot quality, balances, and return reservations. Procurement is authoritative for purchase and receipt history. A procurement read model may display inventory posting status but cannot derive available stock from accepted receipts alone; subsequent transfers, consumption, expiry, waste and adjustments change availability.

Unit conversion must match approved compatible-unit definitions from Phase 4.6/OQ-INV-006. Do not convert incompatible units, round implicitly, or use floating point. Cumulative acceptance/overdelivery checks lock the relevant PO line/receipt stream to serialize concurrent partial receipts. Negative inventory exceptions and valuation remain OQ-INV-004/005/006.

**Trace:** FR-PROC-003; FR-INV-002..006; BR-INV-001..010; NFR-TX-001, NFR-CONC-001, NFR-IDEMP-001; WF-009; OQ-PROC-002, OQ-INV-004..006.



Phase 4.6 now defines the target [operation/movement model](../ingredients-inventory/stock-movements-schema.md), [balance grain](../ingredients-inventory/stock-balances-schema.md), [lot record](../ingredients-inventory/inventory-lots-schema.md), and [end-to-end posting contract](../ingredients-inventory/procurement-integration.md). Final executable FK direction awaits schema approval and version pinning.
