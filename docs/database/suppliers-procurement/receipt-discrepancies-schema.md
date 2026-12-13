# Receipt Discrepancies and Resolution

> **Status: Proposed immutable discrepancy facts.** Tolerances and approval thresholds remain undecided.

## ReceiptDiscrepancy (`receipt_discrepancies`)

Suggested attributes: `id uuid PK`; `purchase_order_id uuid NOT NULL`; `purchase_order_revision_id uuid NOT NULL`; `purchase_order_revision_item_id uuid NOT NULL`; `goods_receipt_id uuid NOT NULL`; optional `goods_receipt_item_id uuid`; optional `goods_receipt_lot_id uuid`; `discrepancy_type text NOT NULL`; optional `expected_quantity/actual_quantity/difference_quantity numeric(24,9)`; optional `expected_amount/actual_amount/difference_amount numeric(19,6)`; optional `currency_code char(3)`; `unit_code_snapshot varchar(40) NULL`; `description text NOT NULL`; `resolution_status text NOT NULL` candidate `OPEN|UNDER_REVIEW|APPROVED_EXCEPTION|REJECTED|RESOLVED|WAIVED`; `reported_by_user_id uuid NOT NULL`; `reported_at timestamptz NOT NULL`; optional `resolved_by_user_id`, `resolved_at`, `resolution_code`, `resolution_notes`; `created_at timestamptz NOT NULL DEFAULT now()`.

Candidate types: `SHORT_DELIVERY`, `OVER_DELIVERY`, `DAMAGED_GOODS`, `EXPIRED_GOODS`, `WRONG_ITEM`, `UNAPPROVED_SUBSTITUTION`, `PRICE_MISMATCH`, `UNIT_MISMATCH`, `QUALITY_FAILURE`. Each record preserves expected and actual facts without overwriting PO revision or receipt. Exactly applicable typed values are populated by discrepancy type; checks enforce valid sign/quantity/currency combinations. Composite FKs prove PO, revision line, receipt and receipt item share the same order/revision/item. User, supplier, PO, receipt and lot references use RESTRICT. Index `(purchase_order_id,resolution_status,reported_at)`, `(goods_receipt_id,resolution_status)`, and `(branch scope via PO, resolution_status)` for exception queues.

## Resolution outcomes and controls

An exception may be approved, rejected, resolved by replacement/new receipt, waived through an authorized tolerance, supplier credit/refund referral to Finance, or recorded as unresolved. Resolution is a separate auditable decision; original discrepancy type, expected value and actual value remain immutable. A price mismatch does not silently change a committed PO price. A unit mismatch does not permit conversion without an approved compatible-unit rule. A substitution cannot be accepted as a different ingredient without mapping/approval. Over-delivered quantity remains held outside available stock until an authorized amendment/exception. Short delivery leaves an unreceived PO balance until replacement, amendment, or approved cancellation.

Supporting photographs/documents use `PurchaseOrderAttachment` with a discrepancy-evidence type and controlled storage reference. No arbitrary tolerance percent or approval amount is encoded. A single discrepancy may link to Finance matching through a later cross-domain reference; this phase does not create an invoice, supplier credit, or payable.

**Trace:** FR-PROC-003/004; FR-INV-003/004; BR-INV-008/009/010/012; BR-AUD-001; WF-009; OQ-PROC-002, OQ-INV-004..006, OQ-FIN-001/002, OQ-ORG-003.

