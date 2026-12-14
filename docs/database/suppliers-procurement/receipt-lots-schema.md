# Goods Receipt Lots

> **Status: Proposed receipt-to-inventory-lot link.** InventoryLot is defined by [Phase 4.6](../ingredients-inventory/inventory-lots-schema.md); Procurement does not create a second authoritative lot catalogue.

## GoodsReceiptLot (`goods_receipt_lots`)

A receipt item may have zero or many physical supplier lots when the ingredient/domain requires batch/expiry tracking. Proposed columns: `id uuid PK`; `goods_receipt_item_id uuid NOT NULL`; `supplier_lot_number varchar(120) NULL`; `manufactured_on date NULL`; `expires_on date NULL`; `delivered_quantity numeric(24,9) NOT NULL`; optional `inventory_lot_id uuid NULL` forward FK; `created_at timestamptz NOT NULL DEFAULT now()`; optional `lot_label_snapshot varchar(160)` and storage-condition note only if required.

No independent `internal_lot_number`, inventory status, available quantity or balance is generated here. Once Inventory posts accepted stock, it creates or associates the authoritative `InventoryLot` and writes its identifier back/reference in the Inventory handoff. The same internal inventory lot may be associated with multiple receipt lots if Inventory later defines consolidation; do not impose uniqueness without its design. Supplier lot number alone may not be globally unique. Index `(supplier_lot_number,expires_on)` for trace/recall inquiry and `(goods_receipt_item_id,id)` for reconciliation.

Checks require positive quantity and `expires_on >= manufactured_on` if both exist. When lot tracking applies, sum of delivered lot quantities must equal receipt-item delivered quantity; enforce in the receive transaction because a row CHECK cannot sum siblings. If the item does not require lot tracking, a lot row is optional. Whether lot tracking is mandatory comes from Phase 4.6 Ingredient classification and BR-INV-004, not Procurement guesses.

Inspection acceptance/rejection is recorded by QualityInspection at the lot when lot rows exist. For perishable goods, pending, rejected or expired stock is not available. Inventory owns quarantine location/state and FEFO consumption. Procurement retains supplier lot/date snapshot for traceability; it does not recalculate expiry, adjust stock or treat expiry as a financial write-off. Never rewrite a supplier's original lot data after posting; corrections use linked evidence/audit under policy.

**Trace:** FR-PROC-003; FR-INV-003/004; BR-INV-004/008/010; WF-009; OQ-PROC-002, OQ-INV-004/006, OQ-DATA-001, OQ-AUD-001/002.

