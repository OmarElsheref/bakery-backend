# Reward redemptions

RewardRedemption links Reward, CustomerProfile, LoyaltyAccount, CheckoutSession/Order, optional points reservation/posted transaction and immutable reward configuration snapshot. Candidate lifecycle: requested, eligible, reserved, confirmed, fulfilled, cancelled, expired, reversed. Unique idempotency operation prevents duplicate fulfillment.

Validate tier/branch/product/reward availability; reserve points and (for physical product) request Inventory reservation; on confirmation consume points exactly once and create Order line/component or a benefit reference. Cross-owner failures release only via idempotent compensation. Cancellation/refund triggers explicit points/reward policy and preserves history.

RewardRedemption represents fulfillment eligibility/status; LoyaltyTransaction remains authority for point movement and OrderPriceComponent for accepted discount. Never double-record price. OQ-MKT-002/005, OQ-SALES-003, OQ-INV-001 and OQ-FUL decisions remain open.
