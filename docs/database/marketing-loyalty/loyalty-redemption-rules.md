# Loyalty redemption rules

LoyaltyRedemptionRule is an immutable effective version with minimum points, increment, points-to-value rate, currency, max amount/percentage, product/branch eligibility and rounding rule. Example proposal: 100 points = 10 EGP eligible discount. Not approved; points are not cash or bank balance.

Quote calculation converts eligible points to exact discount under pinned version, capped by eligible payable basis and stacking policy. Accepted OrderPriceComponent retains conversion, points consumed, currency and eligible lines. No redemption can make payable negative. Partial refunds use original allocation.

Redemption limits, taxes/fees, partial tender and stacking remain OQ-MKT-001/002/005 and OQ-FIN-001/002. Gift-card value remains separate tender.
