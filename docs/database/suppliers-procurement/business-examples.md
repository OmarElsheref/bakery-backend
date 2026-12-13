# Worked Procurement Examples

> **All sample IDs, prices, thresholds, dates and quantities are illustrative, not seed data or approved policy.** EGP is not a confirmed project currency; examples use it only because the business-rule fixture mentions it. Tax, conversion rounding, approval thresholds and tolerances remain open.

## 1. Standard purchase order

Supplier `SUP-001` offers Ingredient `FLOUR-001` as supplier item `FLOUR-25KG`, unit `BAG` (future UnitOfMeasure) and package key `25KG`. A draft PurchaseOrder is scoped to Branch `BR-CAI-01`; revision 1 snapshots 2 bags, item description, unit code/label, base conversion, supplier unit price EGP 1,250 and subtotal EGP 2,500. No tax/shipping is assumed. Approval requirements are selected from an active policy version; after approvals, an authorized buyer commits/sends the exact revision. PO approval or commitment creates no stock movement.

## 2. Multi-level approval

Illustrative policy version for one branch/currency defines cumulative steps: manager from 0, accountant from an example threshold, admin from a higher example threshold. A revision grand total of EGP 30,000 generates one `PurchaseApproval` slot for every applicable step. Each approver must hold the configured RBAC permission at the branch. All records point to this revision and frozen policy version. These amounts and titles are examples only; in a real policy use permission codes, never hardcoded job titles, and owner-approved thresholds/currency semantics.

## 3. Rejected purchase revision

Revision 1 is submitted. Its accountant approval slot is rejected with actor, time and reason. No committed_at is written and the root PO remains uncommitted; Inventory is unchanged. The requester creates revision 2 with a reason and corrected commercial terms. Revision 1 and its rejection remain queryable. Do not edit the rejected revision or reuse its approval slot.

## 4. Revision after approval/commitment

Revision 1 is approved and committed to the supplier for 50 kg. Before any receipt, the supplier negotiates 45 kg. Create full-snapshot revision 2, link `revises_revision_id`, explain the amendment, re-run approval using a policy selected for the new submission, then commit it. Revision 1 stays immutable and any receipt already matched to it continues to reference it. If 35 kg had already been accepted, revision 2 cannot reduce total authorized commitment below those 35 kg; pending/rejected quantities need explicit disposition too.

## 5. Partial receipt

For a committed 50 kg line, Receipt 1 records 40 kg delivered. Quality inspection finalizes 35 kg accepted and 5 kg rejected. Thus 10 kg is undelivered; 15 kg is “remaining to accept” (5 rejected + 10 undelivered). Only 35 kg is eligible to post. A later receipt or authorized cancellation/disposition is needed before the PO closes. This is the detailed arithmetic in [partial receiving](partial-receiving.md).

## 6. Damaged goods rejection

Of 40 kg delivered, 5 kg is damaged. QualityInspection records a final rejection for 5 kg; ReceiptDiscrepancy type `DAMAGED_GOODS` links expected/actual and evidence. The 5 kg is not included in accepted posting. Supplier replacement is captured in a new receipt; credit/refund is routed to Finance. If the 5 kg was never posted, no Inventory decrement is created.

## 7. Over-delivery requiring approval

PO revision allows 50 kg but supplier sends 55 kg. GoodsReceipt records 55 kg physical delivery and discrepancy `OVER_DELIVERY` for 5 kg. The excess 5 kg is pending explicit approved amendment/tolerance and remains unavailable. If approved, record the authorizing revision/exception and post the approved quantity; otherwise reject/return the excess and preserve evidence. No tolerance percentage is assumed.

## 8. Supplier substitution

PO revision requests Ingredient A, but supplier delivers Ingredient B. Record actual supplier item and discrepancy `UNAPPROVED_SUBSTITUTION`; do not attach the amount to A or post it as A. Buyer may create a new revision before commitment for a future delivery, or request an explicitly authorized substitution exception that validates Ingredient B, unit, quality/allergen/recipe suitability and price. If not approved, reject and return/replace. A textual note alone cannot change ingredient identity.

## 9. Multiple receipt lots

One receipt item is 40 kg split into supplier lot `LOT-A` 25 kg and `LOT-B` 15 kg, each with its own manufacture/expiry dates. GoodsReceiptLot sums to the 40 kg item quantity. QualityInspection associates each outcome to its lot; accepted lot IDs map to Phase 4.6 InventoryLot IDs during posting. The Procurement rows preserve supplier batch evidence; Inventory owns internal lot balances, expiry state and FEFO behavior.

## 10. Duplicate receipt retry

A client submits a physical delivery using branch key `RCP-REQ-8f…`; transaction creates receipt and stores the key. After timeout, retry uses the same key, which resolves to the original GoodsReceipt. Posting uses its distinct unique posting idempotency key; one Inventory movement group is produced. A genuinely new truck delivery gets a new idempotency key and is checked against cumulative PO limits.

## 11. Return after accepted stock posting

Thirty-five kg was accepted and posted; later 3 kg from receipt lot `LOT-A` is found unsuitable. PurchaseReturn references the exact receipt item/lot and InventoryLot, requests 3 kg, and enters approval. Inventory verifies availability/reservation and records an idempotent return dispatch movement once authorized. Supplier acknowledgment is physical evidence; Finance records any credit/refund separately. Do not edit the original receipt's accepted 35 kg or report the 3 kg return twice.

## 12. Supplier price change

SupplierPriceHistory has approved EGP 100/kg for an effective period, then a new row at EGP 110/kg from a later UTC instant. Existing committed PO revision at EGP 100/kg remains unchanged. New drafts resolve the price effective at their as-of time; negotiated terms on their revision snapshot are authoritative after submission/commitment. Costing, landed cost and currency scale are not inferred.

## 13. Close with cancelled outstanding quantities

From the 50 kg commitment: 35 kg accepted, 5 kg rejected and 10 kg never delivered. Buyer resolves or authorizes disposition of the rejected 5 kg, then explicitly cancels the remaining 15 kg not accepted (10 undelivered + 5 rejected) under policy. The cancellation is reasoned/audited and does not rewrite revision 1. Once no pending inspection/discrepancy/commitment remains, close the root PO. It may still have an unpaid invoice; Finance settlement is separate.

## 14. Supplier invoice mismatch

Committed revision says 50 kg × EGP 100/kg = EGP 5,000 before other charges. Only 35 kg is accepted. Supplier invoice asks EGP 5,200. Procurement retains PO/receipt/discrepancy facts; Finance performs the invoice/PO/receipt match, records its own exception and payable decision, and may ask Procurement to investigate. No automatic payable of EGP 5,200 or EGP 3,500 is asserted here; tax, contract, freight and credit policy matter.

**Trace:** FR-PROC-001..004; FR-INV-002..008; BR-INV-001..012; BR-ORG-003; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006, OQ-FIN-001..007.

