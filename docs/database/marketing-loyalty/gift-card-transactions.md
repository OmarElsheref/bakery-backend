# Gift card transactions

GiftCardTransaction is an immutable stored-value ledger: card FK, kind ISSUE/REDEEM/REDEMPTION_REVERSAL/REFUND_CREDIT/APPROVED_ADJUSTMENT/EXPIRE candidates, positive exact NUMERIC amount/currency with explicit direction, Order/PaymentAllocation/Refund refs, original transaction ref, unique idempotency source, effective/recorded UTC timestamps and responsible actor.

ISSUE is posted once when eligible purchase payment is verified; redemption/refund credit is one operation per source. Corrections use compensating entries. Sum of postings determines balance; check available after active reservations remains ≥ 0 under lock. Currency is constant per card. No balance mutation or deletion.

Issuance and later redemption are not two merchandise sales. This operational balance ledger does not claim GAAP/statutory liability, revenue, breakage, tax or accounting treatment. Gift-card adjustments require separate approval. OQ-FIN-001/002/007 and legal review block implementation.
