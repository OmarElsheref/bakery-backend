# Goods Receipt Items and Quantity Reconciliation

> **Status: Proposed receipt-line facts.** Accepted/rejected/pending quantities are derived from inspection decisions rather than copied as competing totals.

## GoodsReceiptItem (`goods_receipt_items`)

One row records what was physically delivered against a stable PO line and exact committed revision line. Proposed columns: `id uuid PK`; `goods_receipt_id uuid NOT NULL`; `purchase_order_id uuid NOT NULL`; `purchase_order_revision_id uuid NOT NULL`; `purchase_order_item_id uuid NOT NULL`; `purchase_order_revision_item_id uuid NOT NULL`; `supplier_ingredient_id uuid NOT NULL`; future `ingredient_id uuid NOT NULL`; `delivered_quantity numeric(24,9) NOT NULL`; actual purchase `unit_of_measure_id uuid NOT NULL` future reference; `unit_code_snapshot varchar(40) NOT NULL`; `unit_label_snapshot varchar(120) NOT NULL`; optional `base_unit_id uuid`; optional `base_unit_code_snapshot varchar(40)`; optional `base_quantity_per_received_unit numeric(24,12)` candidate; optional notes; `created_at timestamptz NOT NULL DEFAULT now()`.

Composite FKs prove receipt, PO, revision, stable line and revision line all belong together; the receipt revision must be committed; supplier item and Ingredient must match the revision item unless an approved substitution discrepancy explicitly authorizes a different item. StockLocation and UnitOfMeasure reference the proposed Phase 4.6 [location](../ingredients-inventory/stock-locations-schema.md) and [unit](../ingredients-inventory/units-of-measure-schema.md) models; final FK actions remain an approval gate. Checks require delivered quantity > 0; conversion must be positive and present before quantity can be compared in base units or posted. A unit mismatch may be recorded as evidence, but no invalid/unapproved conversion enters stock.

Unique `(goods_receipt_id,purchase_order_revision_item_id)` is the initial one-row-per-committed-line-per-delivery rule; partial receipts are separate GoodsReceipt headers, each with that line. If a delivery contains multiple package units/lots, GoodsReceiptLot rows split the delivered amount. Index `(purchase_order_revision_item_id,goods_receipt_id)` for cumulative receipt checks and `(ingredient_id,goods_receipt_id)` for traceability. FKs use RESTRICT.

## Derived accepted, rejected, pending and outstanding amounts

Do not persist separate mutable `accepted_quantity`, `rejected_quantity`, and `pending_inspection_quantity` on the receipt line as authoritative values. Derive them from effective, non-superseded QualityInspection results (or a reconciled read projection):

- `delivered = accepted + rejected + pending_inspection` for a fully accounted delivery, normalized to one compatible unit.
- `unreceived = committed_order_quantity - delivered_quantity` (positive means supplier has not delivered it; negative means over-delivery awaiting exception disposition).
- `remaining_to_accept = committed_order_quantity - accepted_quantity`; this includes rejected, pending and not-yet-delivered amounts, so it is not the same as undelivered outstanding.

If query volume later justifies a cache, update it in the same transaction as inspection/reversal and continuously reconcile to source rows. An incomplete inspection leaves a pending quantity; the line is not complete. Do not count inspection attempts that were superseded. Cumulative accepted amount cannot exceed the effective committed quantity except an approved PO amendment/exception. Compare in base units using the frozen conversion, not a floating-point calculation.

**Trace:** FR-PROC-003/004; FR-INV-002/003; BR-INV-008/009/012; WF-009; OQ-PROC-002, OQ-INV-005/006.

