# Coupons schema

Coupon is a definition of coupon-based activation linked to Promotion/PromotionVersion, with type (PUBLIC, PRIVATE, CUSTOMER_SPECIFIC, SINGLE_USE, CAMPAIGN_GENERATED candidates), global/per-customer limit, effective dates, enabled state, restriction snapshot and audit. Conditions/actions stay on PromotionVersion; do not duplicate rule trees. Bind to one exact version or an explicit version-selection rule.

CouponCode is an issued normalized/searchable instance, optionally customer-bound, with issuance/expiry/status/generation batch and safe display suffix. Public codes may be stored normalized. Private high-value codes use a keyed digest or protected encrypted value plus masked reference, secure random generation and rate-limited lookup. Never log plaintext private codes.

CouponReservation holds candidate use during checkout. PromotionRedemption is the sole confirmed-use record for all applied promotions, with optional Coupon/code/reservation refs for coupon use. CouponStatusHistory records definition/code lifecycle; central audit remains source for actor evidence. Deactivation does not erase usage. OQ-MKT-001/004 remain open.
