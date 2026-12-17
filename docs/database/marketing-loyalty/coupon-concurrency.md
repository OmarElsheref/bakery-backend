# Coupon concurrency

Enforce global and per-customer caps by locking the usage scope before reading confirmed redemptions and active reservations. Candidate lock order: Promotion/Coupon → CouponCode → customer usage scope → checkout reservation. Use row locks or conditional version updates; commit reserve/confirm/release once. Limit-one code may also use a partial unique constraint.

Usage counters, if later added, are rebuildable projections updated in the same transaction; source usage remains reservations plus PromotionRedemptions. Avoid read-then-write without locks. Retry only bounded deadlock/serialization failures with the same idempotency key. Expiry worker claims a hold and transitions once; expired rows cannot confirm.

Customer-code ownership is checked server-side. Active holds count toward customer limits. Late payment after expired reservation triggers payment recovery and fresh eligibility/quote, not override. Limits, isolation, TTL and reuse after cancel/refund remain OQ-MKT-004, OQ-MKT-001 and OQ-OPS-001/002.
