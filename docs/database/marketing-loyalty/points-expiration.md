# Points expiration

Worker selects eligible lots by expires_at and stable ID, claims idempotently, locks account/lots, checks reservations, appends one EXPIRE LoyaltyTransaction and allocations, updates projection/outbox in one Loyalty transaction. Retry recognizes source operation and cannot expire twice.

No deletion. Define exact UTC cutoff and whether points remain redeemable at equality. Customer notice/reminder belongs to consent-aware future Engagement/Notifications, not this phase.

Reversal references expiry and source lot; restoration of expired redeemed points remains policy-dependent. Report expired totals separately. OQ-MKT-002/005, OQ-DATA-001 and OQ-OPS-001/002 remain open.
