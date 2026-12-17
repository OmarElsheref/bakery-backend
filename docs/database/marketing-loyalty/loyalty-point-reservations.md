# Loyalty point reservations

LoyaltyPointReservation holds integer points for CheckoutSession/PriceQuote or RewardRedemption: account, source, quantity, status, reserved/expiry/confirmation/release times, idempotency key and row version. Candidate states RESERVED, CONFIRMED, RELEASED, EXPIRED. Reserve against specific lots to prevent parallel double-spend.

Lock account then eligible lots, check earned minus redeemed/expired/reversed minus active holds, and insert reservation plus allocations atomically. Confirm only with accepted order/reward and matching quote/rule; release/expire once. If a lot expires during a hold, do not extend or consume without the decided policy.

Coordinate with Phase 4.8 order confirmation and Phase 4.9 payment via idempotent commands/compensation. OQ-MKT-002/005, OQ-SALES-003 and OQ-OPS-001/002 remain open.
