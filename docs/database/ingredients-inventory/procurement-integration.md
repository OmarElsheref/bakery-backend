# Procurement Integration Contract

> **Status: Proposed contract resolving Phase 4.5 forward references.** No duplicate receipt or supplier model.

Phase 4.5 remains authority for Supplier, PurchaseOrder/revisions/items, GoodsReceipt/items/lots, QualityInspection, ReceiptDiscrepancy and PurchaseReturn. Phase 4.6 owns Ingredient, UnitOfMeasure, StockLocation, InventoryLot, StockBalance, InventoryOperation and StockMovement. SupplierIngredient links to Ingredient and shared UOM; PurchaseOrderRevision points to receiving StockLocation; GoodsReceiptLot captures delivered supplier batch and optional InventoryLot association.

### Goods receipt post

1. Require a committed PO revision and posted/final receipt facts. Reconcile ordered, delivered, accepted, rejected and remaining quantities against the exact immutable revision. Direct receipt without PO remains blocked by OQ-PROC-002.
2. Convert purchase quantity using the effective approved item-specific factor, snapshot original quantity/UOM, factor/version and base quantity. Reject incompatibility or undisclosed rounding.
3. Create/link InventoryLot for required lot tracking, preserving supplier lot/date facts. Create receipt quantity in PENDING_INSPECTION where quality is unresolved. Only final accepted, valid quantity may become AVAILABLE.
4. Write one InventoryOperation keyed by GoodsReceipt/line/lot posting version, StockMovement header/entries, lot association and balance projection in one DB transaction with receipt posting outcome, when one modular-monolith database is used.
5. Return durable operation/movement/lot IDs to Procurement. Retry returns the original result; it cannot create a second balance increase. Corrections use compensating operation and source audit.

Pending/rejected/expired/damaged/unapproved substitution is unavailable. Quarantine location vs quality bucket must be selected without double-count. Purchase return requires Inventory to reserve and reduce accepted stock, while Procurement retains return header/dispatch facts and Finance owns credit/refund/settlement. Receipt does not create invoice/payable or confirm acquisition cost by itself. If domain deployments ever separate, use transactional outbox plus idempotent consumer and reconciliation; never hold a DB transaction across network calls.

Trace: FR-PROC-001..004, FR-INV-002..006, BR-INV-004/008/009/010, WF-009, NFR-TX-001/CONC-001/IDEMP-001; OQ-PROC-001/002, OQ-INV-004/005/006, OQ-FIN-001/002.
