# Promotion actions

PromotionAction attaches to PromotionVersion: type, sequence/priority, basis, optional percentage or fixed NUMERIC+currency, maximum amount, eligible quantity, optional Catalog ProductVariant reward reference, multiplier and rounding-rule version. Check numeric bounds and action-specific required fields. Currency precision remains OQ-FIN-001.

Candidate action kinds: percentage/fixed discount, free delivery, buy-X-get-Y, bundle discount, free product, loyalty multiplier and fixed bonus points. Monetary changes return exact components to Pricing. Loyalty actions reference an earning rule and issue a points transaction; they are not discounts. Free products are normal Catalog/OrderItem identity with Inventory availability, not negative-price rows or duplicate products.

Published versions snapshot eligible basis, target, sequence/cap/rounding. Accepted quote/order keeps result. Discount cannot exceed eligible basis; payable cannot be negative; allocation reconciles. Buy-X-get-Y, reward stock and funding remain proposed. OQ-MKT-001/002/005 and OQ-FIN-001/002 remain open.
