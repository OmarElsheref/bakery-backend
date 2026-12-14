# Purchase Returns and Lifecycle

> **Status: Proposed return request/dispatch records.** Inventory movement and financial credit/refund remain owned elsewhere.

## PurchaseReturn (`purchase_returns`)

Header fields: `id uuid PK`; `return_number varchar(48) NOT NULL UNIQUE`; `supplier_id uuid NOT NULL`; `branch_id uuid NOT NULL`; future `source_stock_location_id uuid NOT NULL`; `original_goods_receipt_id uuid NOT NULL`; `return_status text NOT NULL`; `requested_by_user_id uuid NOT NULL`; optional `approved_by_user_id/approved_at`; optional `dispatched_by_user_id/dispatched_at`; optional `supplier_acknowledged_at`; opaque future Finance `settlement_reference uuid NULL` only after contract is defined; `reason text NOT NULL`; `created_at/updated_at timestamptz NOT NULL DEFAULT now()`; `row_version integer NOT NULL DEFAULT 1`. FKs to Supplier, Branch, receipt, users and location are RESTRICT. Composite constraints prove the receipt, supplier and branch match. Unique return number is concurrency-guarded; branch/status/time index supports queues.

## PurchaseReturnItem (`purchase_return_items`)

Each item links `purchase_return_id`, original `goods_receipt_item_id`, optional `goods_receipt_lot_id`, future `inventory_lot_id`, and `purchase_order_revision_item_id`; captures positive `requested_quantity numeric(24,9)`, unit ID/code snapshot, reason, optional approved/dispatched quantity, and creation time. A composite FK proves lot/item/receipt/PO line ancestry. Use exact unit snapshot and compatible conversion. Return quantities may not exceed eligible accepted quantity less dispatched returns and active reservations. Rejected goods never posted to available stock follow a discrepancy/rejection route, not a stock return. Use `ON DELETE RESTRICT` and an index by original lot/item.

## PurchaseReturnStatusHistory (`purchase_return_status_history`)

This justified addition preserves immutable workflow history: `id uuid PK`; `purchase_return_id uuid`; `previous_status nullable`; `new_status`; `actor_user_id nullable only for controlled system event`; `effective_at timestamptz`; optional reason; `created_at default now()`. Return status update and history insertion are atomic. Index `(purchase_return_id,effective_at DESC,id)`. Do not overwrite original receipt/inspection; do not cascade-delete the return evidence.

## Candidate transition lifecycle

| Transition | Preconditions | Inventory effect | Finance/supplier effect |
| --- | --- | --- | --- |
| DRAFT → PENDING_APPROVAL | Eligible accepted lot/quantity exists; reason, source receipt/location/item recorded. | Reserve/hold eligible quantity only through Inventory contract; no deduction yet. | No credit or refund. |
| PENDING_APPROVAL → APPROVED or REJECTED | Authorized branch-scoped reviewer; separation rule if approved by owner. | Approval authorizes preparation; no stock movement yet. | No settlement. |
| APPROVED → DISPATCHED | Physical quantity reconciled; inventory reservation still valid; dispatch actor/time recorded. | Inventory posts one idempotent outbound return movement, or a controlled reversal if its contract defines dispatch differently. | Supplier claim may begin; no credit assumed. |
| DISPATCHED → RECEIVED_BY_SUPPLIER | Supplier acknowledgement/evidence recorded. | No second deduction. | Physical receipt confirmed only. |
| RECEIVED_BY_SUPPLIER → SETTLED | Finance confirms credit note/refund/offset via its own record; reference linked. | None. | Finance owns amount, currency, payable offset/refund. |
| DRAFT/PENDING_APPROVAL/APPROVED → CANCELLED | Cancel before dispatch, release reservation through Inventory if any, actor/reason. | Release/restore hold exactly once. | No supplier credit. |

All statuses are candidates from the phase brief; transitions and authorities remain open. `SETTLED` is a reconciliation projection/state only after Finance evidence, not a Procurement payment. Supplier replacement is a new GoodsReceipt and is not the same as a return settlement. Prevent duplicate returns with locked cumulative eligible-quantity checks; an approval or dispatch retry cannot create duplicate movements. A return of posted/available goods requires stock availability; return quantities cannot consume a quantity already reserved for another operation. No original receipt row is rewritten.

**Trace:** FR-PROC-003/004; FR-INV-003/004; BR-INV-002/004/008/010/012; BR-AUD-001; WF-009; OQ-PROC-002, OQ-INV-004/005/006, OQ-FIN-001..007, OQ-ORG-003.



Typed Phase 4.6 source link: on approved return dispatch, PurchaseReturn records the unique InventoryOperation reference for stock effects; Inventory validates available lot quantity and posts movement/balance. Return header and purchase-return status history remain Procurement-owned; credit/refund remains Finance-owned. See [Phase 4.6 return integration](../ingredients-inventory/procurement-integration.md).
