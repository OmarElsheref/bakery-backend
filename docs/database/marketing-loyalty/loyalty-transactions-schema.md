# Loyalty transactions schema

LoyaltyTransaction is an append-only integer-points ledger: UUID, account FK, kind (EARN, REDEEM, EXPIRE, REVERSAL, BONUS, ADJUSTMENT_CREDIT/DEBIT candidates), signed integer or explicit direction+magnitude, source operation/type/reference, optional Order/Refund/RewardRedemption, original transaction for reversal, rule version, idempotency ref, effective/recorded UTC times and responsible actor.

Unique scoped source operation prevents duplicate earn/redeem. Posted rows are never updated/deleted; correction appends compensating transaction linked to original. Enforce kind-specific source, integer point magnitude, account/program consistency and reason/approval for manual adjustment. Negative balance policy is open.

Ledger is loyalty-only, not money or accounting. Cached LoyaltyAccount balance is a projection. Refund reversals trace original eligible spend/allocations; points already spent require owner policy, never automatic cash charge. OQ-MKT-002/003 and NFR-IDEMP-001 apply.
