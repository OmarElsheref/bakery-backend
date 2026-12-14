# Stock Adjustments

> **Status: Proposed permission-gated correction workflow.** Never silently edit a balance.

StockAdjustment → stock_adjustments: id uuid PK; adjustment_number; branch/location FKs; status DRAFT/PENDING_APPROVAL/APPROVED/REJECTED/POSTED/CANCELLED; reason code/explanation; created/approved User IDs; nullable unique count_id FK InventoryCount; unique inventory_operation_id FK InventoryOperation on post; submit/approve/post times; row_version; idempotency key.

StockAdjustmentItem → stock_adjustment_items: id uuid PK; adjustment_id; line; InventoryItem; nullable lot; quality state; expected snapshot; counted/corrected quantity; signed delta; base UOM; optional cost snapshot; reason; unique adjustment/line. Signed deltas are explicit. Each approved adjustment has exactly one unique posting movement.

Adjustments post physical quantity delta and cannot bypass reservation locks. A negative adjustment cannot exceed unreserved eligible stock unless an approved disposition releases the reservation under policy. Quality reclassification is a paired zero-net movement, not a loss. Negative stock remains disabled pending OQ-INV-003 and explicit permission/reason/audit if ever approved.

Count-origin adjustment is unique per approved count result. Preparer/approver separation is proposed; limits are undecided. Posted record is immutable; correction uses a reversal/new adjustment. Index branch/status/time; unique idempotency and count reference. Trace: FR-INV-003; BR-INV-003/010; WF-014; OQ-INV-003/004; OQ-AUD-002.
