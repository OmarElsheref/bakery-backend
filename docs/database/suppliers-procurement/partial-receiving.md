# Partial Receiving and Reconciliation Example

> **Status: Illustrative arithmetic, not seed data or approved tolerance policy.** Quantities are exact decimal measures in a future compatible unit; final precision/rounding awaits OQ-INV-006.

## Quantity model

For each PO revision line, normalize the committed quantity and receipt quantities to the revision's base-unit snapshot before comparing:

`delivered = accepted + rejected + pending inspection` (for delivery physically received and currently accounted for).

`unreceived = committed quantity − delivered quantity` (positive means not yet delivered; negative means excess delivery needing discrepancy resolution).

`remaining to accept = committed quantity − accepted quantity` (includes rejected, pending and unreceived amount). This is not synonymous with unreceived outstanding.

No stored counter replaces immutable PO revision lines, receipt lines, inspection outcomes and approved quantity amendments. A read projection may cache cumulative values if rebuilt/reconciled against these source rows.

## Worked example

PO revision line commits **50 kg**. Supplier delivers **40 kg**. Inspection finalizes **35 kg accepted** and **5 kg rejected**; none is pending.

- Delivered: 40 kg.
- Accepted and eligible for Inventory posting: 35 kg, after the receipt's posting transaction succeeds.
- Rejected awaiting disposition: 5 kg; it remains unavailable.
- Undelivered outstanding: `50 − 40 = 10 kg`.
- Remaining to accept: `50 − 35 = 15 kg` (the 5 kg rejected plus 10 kg not delivered).

This distinguishes the source example's “outstanding 15 kg” as not-yet-accepted, while 10 kg is literally undelivered. A report must name the metric. Procurement does not declare the PO fully received because 40 kg arrived: inspection and the remaining 10 kg are unresolved.

## Subsequent dispositions

- **Replacement:** Supplier sends 5 kg to replace the rejected amount and 10 kg to fulfill the undelivered amount. Record a second GoodsReceipt against the applicable committed revision; inspect each lot; do not edit the first receipt.
- **Rejected goods returned:** If the rejected 5 kg was never posted, record the discrepancy/physical rejection; do not create an Inventory stock deduction. A supplier replacement is a new receipt. A credit/refund is Finance-owned.
- **Outstanding amount cancelled:** If owner policy allows, approval records cancellation of the unreceived/rejected residual with reason. The revision is not rewritten; a successor full-snapshot revision or an explicit authorized outstanding-cancellation event records the change. Once all receipts, inspections and residual dispositions are complete, the root PO may close; accepted goods remain in Inventory.
- **Over-delivery:** If 55 kg arrives against 50 kg, the excess 5 kg is a discrepancy and remains unavailable until an approved amendment/exception. Never truncate or silently accept it.
- **Duplicate receipt retry:** Reuse the same branch-scoped idempotency key; return the original GoodsReceipt/posting result. A new key represents a distinct physical delivery and must pass cumulative limits.

Receipt/inspection completion, Inventory posting, and supplier invoice match are separate. A pending inspection cannot count as accepted stock; rejected or expired quantities cannot be posted as available. Whether Inventory posts accepted lots while other receipt lines remain pending is an open operational choice; the conservative initial proposal holds the posting until all lines in that receipt have final decisions.

**Trace:** FR-PROC-003/004; BR-INV-008/009; WF-009; OQ-PROC-002, OQ-INV-004..006, OQ-FIN-001/002.

