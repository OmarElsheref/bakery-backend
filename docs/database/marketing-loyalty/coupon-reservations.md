# Coupon reservations

CouponReservation temporarily holds use for one authenticated customer, CheckoutSession, immutable PriceQuote and PromotionVersion. Fields: coupon/code refs, customer/checkout/quote IDs, reserved usage quantity, status, idempotency operation, reserved_at/expires_at/confirmed_at/released_at and row version. Status candidates RESERVED, CONFIRMED, RELEASED, EXPIRED. A cart entry alone never consumes use.

Reserve only after quote validation and near checkout per the undecided TTL. Under Coupon and customer-use-scope locks, count confirmed redemptions plus unexpired reservations; reject if limit would be exceeded. Unique operation key prevents retry duplication. Expiry releases held use once; expired reservation cannot confirm.

On payment failure/order rollback, release with idempotent compensation/reconciliation. If payment succeeds after coupon hold expires, preserve verified payment and rerun eligibility for a new quote; never reuse expired reservation or alter accepted price. Coordinate Phase 4.8 checkout and Phase 4.9 payment expiry. OQ-MKT-004, OQ-SALES-002, OQ-FIN-006 and OQ-OPS-001/002 remain open.
