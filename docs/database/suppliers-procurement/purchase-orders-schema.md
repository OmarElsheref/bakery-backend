# Purchase Order Aggregate

> **Status: Proposed stable aggregate with immutable revisions.** Approval, supplier commitment, receipt progress and settlement are separate facts.

## PurchaseOrder (`purchase_orders`)

The root is a stable number and operational scope, not the mutable source of commercial terms.

| Column | Type | Null/default | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | PK; UUIDv7 candidate | Stable PO identity. |
| `purchase_order_number` | `varchar(48)` | NOT NULL UNIQUE | Human/business reference. |
| `supplier_id` | `uuid` | NOT NULL FK `suppliers.id` | Fixed supplier for this PO; changing supplier requires a new PO after creation. |
| `branch_id` | `uuid` | NOT NULL FK Phase 4.3 `branches.id` | Requesting/receiving branch scope. |
| `requesting_user_id` | `uuid` | NOT NULL FK `users.id` | Original requester. |
| `lifecycle_status` | `text` | NOT NULL | Candidate `DRAFT|OPEN|CANCELLED|CLOSED`. Approval and receiving are not encoded here. |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL DEFAULT now() | UTC instants. |
| `cancelled_at`, `cancelled_by_user_id` | `timestamptz`, `uuid` | NULL | When/actor cancelled remaining commitment. |
| `closed_at`, `closed_by_user_id` | `timestamptz`, `uuid` | NULL | When/actor closed after outstanding quantities resolved. |
| `row_version` | `integer` | NOT NULL DEFAULT 1 | Optimistic concurrency token. |

There is intentionally no mutable currency, tax, shipping, discount, line total, current supplier price, `received_quantity`, `settled_amount`, or `receiving_status` column on this root. These commercial values live in `PurchaseOrderRevision`; receipt progress is derived from immutable receipt/inspection facts; settlement is Finance-owned.

The receiving stock location belongs to each revision because it may change before supplier commitment. It must reference future `StockLocation` and be proven to belong to the same `branch_id` by composite FK/transaction validation. Once a revision is committed, its location is frozen and every GoodsReceipt line references that exact commitment.

## Numbering, relationships and lifecycle

Unique `purchase_order_number` is the final concurrency guard. Allocation can use a PostgreSQL sequence or a counter row locked transactionally; gaps are acceptable, number format/scope/year are owner decisions. Do not derive uniqueness from a client-generated sequential integer. Index `(branch_id,lifecycle_status,created_at DESC)` for scoped work queues and `(supplier_id,created_at DESC)` for supplier purchasing history. Branch, Supplier, User actor FKs use `ON DELETE RESTRICT`.

Root transitions are append-recorded in `PurchaseOrderStatusHistory`. Draft is not a commitment and has no inventory effect. Transition to OPEN occurs when an approved revision is explicitly committed/sent to the supplier. Receiving progress is computed from committed line quantities, accepted/rejected/pending inspections and approved outstanding cancellation. `CLOSED` means no unresolved commitment/receipt disposition under the yet-to-be-approved closure policy; it does not mean invoice settled. No root state change can erase a receipt.

`PurchaseOrderItem` is a stable line identity. Each revision has its own immutable `PurchaseOrderRevisionItem` snapshots. A GoodsReceipt references both stable item ID and exact committed revision item. Full field-level revisions are described in [revision design](purchase-order-revisions-schema.md).

**Trace:** FR-PROC-002/004; BR-ORG-003; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-005/006, OQ-AUD-001/002.

