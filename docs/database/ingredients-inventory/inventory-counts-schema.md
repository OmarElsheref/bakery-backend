# Inventory Counts

> **Status: Proposed snapshot and recount evidence.** A count does not itself change stock.

InventoryCount → inventory_counts: id uuid PK; unique count_number; branch/location scope; count_type FULL/CYCLE/SPOT; blind_count; status DRAFT/IN_PROGRESS/SUBMITTED/UNDER_REVIEW/APPROVED/REJECTED/POSTED/CANCELLED; snapshot_at and movement high-water marker; creator/reviewer/approver; timestamps; row_version; idempotency key.

InventoryCountItem → inventory_count_items: id uuid PK; count FK; InventoryItem; optional lot; quality state; snapshot book quantity; observed quantity nullable; variance; base UOM; counter/time; final recount nullable FK; status; unique count/grain. Grain is null-safe item/location/lot/state. Snapshot preserves expected stock once.

InventoryCountRecount → inventory_count_recounts: id uuid PK; count-item FK; attempt number; observed quantity; actor; counted_at; reason; optional evidence reference. Unique item/attempt. Previous count/recount is never overwritten.

Count scope can be location, item, lot or quality segment. Lot-tracked stock is counted per lot/state; do not aggregate incompatible units. Every movement after snapshot must be reconciled. Snapshot strategy is open; candidate is a short transaction checkpoint plus controlled freeze of counted grains, or explicit reconciliation of post-snapshot movements. Do not compare stale snapshot to current physical count blindly.

Approved count creates one StockAdjustment with a unique count/result reference. Posting updates balance and movement atomically; retry cannot post twice. FKs RESTRICT. Index status/location/snapshot, count-item grain, recount attempt. Trace: FR-INV-003; BR-INV-003/010; NFR-CONC-001/TX-001; OQ-INV-003/004, OQ-AUD-002.
