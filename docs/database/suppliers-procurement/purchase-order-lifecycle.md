# Purchase Order Lifecycle and Status Transitions

> **Status: Proposed state decomposition.** Status names and authorities must be confirmed under OQ-PROC-001/002 and OQ-ORG-003.

## Separate facts instead of one overloaded state

The stable `PurchaseOrder.lifecycle_status` is only `DRAFT`, `OPEN`, `CANCELLED`, or `CLOSED`. A revision has its own editability lifecycle (`DRAFT`, `SUBMITTED`, `WITHDRAWN`, `SUPERSEDED`); approval outcome is calculated from the required `PurchaseApproval` rows; supplier commitment is `PurchaseOrderRevision.committed_at`; receipt progress is calculated from receipts, inspection and canceled outstanding quantities; Finance settlement has no Procurement status. `APPROVED`, `SENT_TO_SUPPLIER`, `PARTIALLY_RECEIVED`, `FULLY_RECEIVED`, `REJECTED`, and `SETTLED` are not competing values on the PO root.

`PurchaseOrderStatusHistory` is append-only: `id uuid PK`, `purchase_order_id uuid`, `previous_status nullable`, `new_status`, `actor_user_id nullable for system action`, `effective_at timestamptz`, optional reason, `created_at default now()`. Update root status and insert event atomically. Approval and receipt histories live in their own records.

## Root transition table

| From → To | Permission candidate | Preconditions | Inventory/finance effect | Audit |
| --- | --- | --- | --- | --- |
| New → DRAFT | `procurement.purchase-order.create` | Authorized actor; active supplier and branch scope. | None. | Requester, branch, time, idempotency. |
| DRAFT → OPEN | `procurement.purchase-order.commit` | A revision is approved under its snapshotted policy, or policy returns no required steps; revision is explicitly issued and committed. | No stock movement. Supplier commitment is recorded on revision. | Issuing actor, exact revision, time, external ref/reason. |
| DRAFT → CANCELLED | `procurement.purchase-order.cancel` | No committed revision or receipt. | None. | Actor and reason. |
| OPEN → CLOSED | `procurement.purchase-order.close` | All committed quantities are accepted/rejected with final disposition, or remaining quantity cancellation is authorized; no pending receipt/inspection/discrepancy requiring action. | No new stock; accepted receipts persist. Finance may still have an invoice/payable. | Actor, closure reason, residual quantity calculation. |
| OPEN → CANCELLED | Normally disallowed after commitment | If owner later approves this use, it may only cancel future outstanding commitment; receipts and accepted inventory remain. Preferred representation after partial fulfillment is `CLOSED` with an explicit residual-cancellation reason. | Never reverses accepted receipt or silently updates Finance. | Separate approval and complete receipt/cancellation evidence. |
| CLOSED/CANCELLED → any active state | Not allowed by default | Reopen would require a reviewed owner policy; recommended create a new PO for new commitment. | No implicit stock or finance mutation. | Explicit privileged event if ever supported. |

Revision transitions are documented in [revision design](purchase-order-revisions-schema.md): draft may be edited; submitted revision is immutable; rejection is an approval decision; an editor creates a new revision; committed revision remains historical and cannot be edited. Purchase approval is not supplier commitment. A status change cannot erase accepted receipts or supplier obligations.

## Derived receiving progress

Report values such as `NOT_RECEIVED`, `PARTIAL`, `RECEIPT_COMPLETE`, and `OUTSTANDING_CANCELLED` as a projection, not a second authoritative PO status. `PARTIALLY_RECEIVED` means at least some quantity has been delivered but not all committed quantity is accounted for. A delivered line is not complete while inspection is pending. A rejected quantity is not accepted stock and needs a disposition. Remaining committed quantity can be closed only through an authorized cancellation/waiver. Finance can still show unpaid after a PO is closed; Procurement must not set `SETTLED`.

**Trace:** FR-PROC-002..004; BR-INV-008; BR-ORG-003; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004/005, OQ-AUD-001/002.

