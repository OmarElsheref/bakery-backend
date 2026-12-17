# Loyalty earning rules

LoyaltyEarningRule is an immutable effective-dated policy: eligible spending basis, integer points rate, currency, minimum amount, product/category/branch restrictions, membership/campaign multiplier, rounding rule, version and publication actor/time.

Illustrative proposal only: one point per 10 EGP of eligible spend, posted after order completion. Neither value nor event timing is approved. Decide treatment of delivery fees, tax, discounts, refunded amount, gift-card purchase and gift-card-funded order. Do not count stored-value sale and later redemption as two merchandise sales.

Calculate from exact accepted OrderPriceComponent snapshots under approved basis; pin rule version and deterministic integer rounding. Loyalty multiplier affects points, not merchandise discount. Duplicate completion event returns prior transaction. OQ-MKT-002/005 and OQ-FIN-001/002 remain open.
