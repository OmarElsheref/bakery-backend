# Goods Receipt Header

> **Status: Proposed PO-backed receipt model.** Direct receipt without a purchase order remains an explicit unresolved exception; this initial shape requires a committed PO revision.

## GoodsReceipt (`goods_receipts`)

Suggested columns: `id uuid PK`; `receipt_number varchar(48) NOT NULL UNIQUE`; `purchase_order_id uuid NOT NULL`; `purchase_order_revision_id uuid NOT NULL`; `supplier_id uuid NOT NULL`; `branch_id uuid NOT NULL`; `stock_location_id uuid NOT NULL` forward reference; `supplier_delivery_reference varchar(120) NULL`; `received_by_user_id uuid NOT NULL`; `received_at timestamptz NOT NULL`; `receipt_status text NOT NULL` candidate `DRAFT|RECEIVED|CANCELLED`; `posting_status text NOT NULL DEFAULT UNPOSTED` candidate `UNPOSTED|POSTED|REVERSED`; `creation_idempotency_key uuid NOT NULL`; `posting_idempotency_key uuid NOT NULL`; `inventory_posting_reference uuid NULL`; `notes text NULL`; `created_at/updated_at timestamptz NOT NULL DEFAULT now()`; optional `posted_at`, `posted_by_user_id`.

Each receipt is against the exact committed PurchaseOrderRevision; the supplier and branch must match the PO; the receiving StockLocation must belong to that branch. Composite FKs/transaction validation enforce all context. Receipt date is a UTC instant. Direct receiving is not represented by null POs here; if approved later, add a separately permissioned exception shape with an auditable non-PO reason and item master reference.

Unique receipt number and unique `(branch_id,creation_idempotency_key)` prevent duplicate submission; unique posting idempotency/reference prevents duplicate inventory posting. Index `(purchase_order_id,received_at,id)`, `(branch_id,receipt_status,received_at DESC)`, and `(supplier_id,received_at DESC)` support PO history and receiving queues. POs and suppliers are RESTRICT references. A posted receipt is immutable; corrections use Inventory reversal/adjustment and linked discrepancy/correction facts, never edit the original receipt. A cancelled receipt must not have a stock posting.

Inspection state is derived from `QualityInspection`; receiving progress is derived from receipt items and PO revision quantities. Do not store `is_fully_received` or `inspection_status` as duplicate header truth. `POSTED` means the accepted quantities were atomically handed to the Inventory owner contract and a reference was recorded; it does not mean invoice settled.

**Trace:** FR-PROC-003/004; FR-INV-003/004; BR-INV-002/004/008/010; WF-009; OQ-PROC-002, OQ-INV-004..006, OQ-ORG-003.



Typed Phase 4.6 source link: GoodsReceipt.inventory_posting_reference resolves to InventoryOperation.id with a unique FK, not an unvalidated freeform ID. One posted receipt operation can contain many movement entries for accepted lines/lots. Receipt, operation, movement, lot association, balance projection and posting state commit atomically where a shared database is used. See [Phase 4.6 receipt integration](../ingredients-inventory/procurement-integration.md).
