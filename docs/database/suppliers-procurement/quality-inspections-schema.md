# Quality Inspections

> **Status: Proposed inspection-attempt model.** Quality criteria, sampling, quarantine and reinspection rules require owner/food-safety review.

## QualityInspection (`quality_inspections`)

Each row records one inspection attempt for a receipt item or a specific receipt lot, never both levels as independent counted quantity. Proposed columns: `id uuid PK`; `goods_receipt_item_id uuid NOT NULL`; optional `goods_receipt_lot_id uuid`; `inspection_number integer NOT NULL`; optional self-FK `supersedes_inspection_id uuid`; `inspection_status text NOT NULL` candidate `PENDING|PASSED|PARTIALLY_PASSED|FAILED|SUPERSEDED`; `inspected_quantity numeric(24,9) NULL`; `accepted_quantity numeric(24,9) NULL`; `rejected_quantity numeric(24,9) NULL`; `inspected_by_user_id uuid NOT NULL`; `inspected_at timestamptz NOT NULL`; `rejection_reason text NULL`; `inspection_notes text NULL`; optional evidence attachment reference; `created_at timestamptz NOT NULL DEFAULT now()`.

One inspection target is either the receipt line or one line-owned GoodsReceiptLot. Composite FKs prove a lot belongs to the supplied receipt item. Unique `(goods_receipt_item_id,inspection_number)` and `(goods_receipt_lot_id,inspection_number)` sequence attempts; at most one current non-superseded decision per target/slice. If the line is inspected by lots, no concurrent line-level inspection may account for the same quantity. Enforce this coverage invariant transactionally.

For a final decision, `accepted_quantity + rejected_quantity = inspected_quantity`, all quantities nonnegative, and inspected quantity positive. `PASSED` requires rejected=0; `FAILED` requires accepted=0 and rejected>0; `PARTIALLY_PASSED` requires both accepted and rejected positive. `PENDING` has no accepted/rejected decision yet. Reinspection supersedes exactly the prior inspection slice and does not add a second quantity; prior rows remain immutable. Current effective accepted/rejected/pending is computed from unsuperseded final results plus uninspected delivered quantity. A sample test is not automatically the full lot decision unless an approved quality protocol defines it.

## Operational effects

Proposed rule: only final accepted quantity is eligible for Inventory posting. Pending quantities remain quarantined/unavailable; rejected quantities are never posted as available stock. Inventory determines whether quarantine is a separate location, lot quality state, or controlled movement. Reinspection cannot double-count acceptance. Posting is idempotent and atomic with the effective inspection snapshot; once posted, later inspection changes need an Inventory correction/reversal contract, not an edit to the posted row.

Inspection requirements by ingredient/perishability, temperature/sampling evidence, who can release a lot, review thresholds, and whether partial accepted quantity may post before all receipt lines finish are open decisions. `QualityInspection` contains confidential quality evidence and actor information; access is purpose-limited and audited. Supplier notes are not customer-visible product quality claims.

**Trace:** FR-PROC-003; FR-INV-003/004; BR-INV-004/008/010; WF-009; OQ-PROC-002, OQ-INV-004/006, OQ-ADM-001, OQ-AUD-001/002.

