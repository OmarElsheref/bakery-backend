# Inventory Lots and Supplier Batches

> **Status: Proposed authoritative Inventory lot identity.** Procurement retains source delivery evidence.

InventoryLot → inventory_lots fields: id uuid PK; inventory_item_id FK; internal_lot_number varchar(100); supplier_lot_number varchar(120) nullable; original_goods_receipt_lot_id nullable FK GoodsReceiptLot; future typed production_batch_id FK; manufactured_on/received_on/expires_on date; inventory_cost_history_id nullable typed FK; traceability note; actor/time.

Unique (inventory_item_id,internal_lot_number). Supplier lot number is not globally unique. Lot has no mutable location, balance or quality; a lot can span locations and quality segments. Item tracking policy determines whether a null lot is allowed. Expiry >= manufacture when both exist; preserve expired-on-arrival source fact and block by policy. Partial inspection can accept and reject portions of one lot.

GoodsReceiptLot supplies supplier lot/date snapshots. On accepted posting, Inventory creates or associates the authoritative lot and records the association. Unique origin receipt-lot and idempotency prevent duplicate lots. Final FK direction/migration order is a gate. Index item/expiry/received/id for FEFO; supplier lot/expiry for recall. Trace: FR-INV-004, FR-PROC-003, BR-INV-004/008, WF-009/014; OQ-PROC-002, OQ-INV-004/006.
