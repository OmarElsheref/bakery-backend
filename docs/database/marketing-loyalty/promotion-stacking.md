# Promotion stacking

PromotionStackingRule is a version-scoped compatibility/exclusion relation or group configuration. Candidate fields: version/group, compatible/exclusive mode, excluded group/version, priority, maximum combination count and optional combined cap/currency. Validate pair uniqueness, stable order, and contradictory rules before publish.

Stacking policy is unresolved. OQ-MKT-001 recommends no stacking unless explicitly compatible, but that is not approved. One coupon per order is a candidate, not a decided rule. Automatic offers, coupon, free delivery, points redemption, membership benefits, employee discounts and gift cards need explicit compatibility and order. Paid gift cards are tender, never promotion.

Candidate pricing sequence: validate base quote and eligible lines; deterministically choose offers; calculate/allocate line and order discounts; apply free-delivery component; apply points redemption only if approved. Tax placement and rounding remain owner decisions. Persist exact component allocations; never apply an offer twice through campaign associations. OQ-MKT-001, OQ-FIN-001/002, OQ-SALES-002 and OQ-FUL-002 remain open.
