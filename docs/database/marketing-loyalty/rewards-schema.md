# Rewards schema

Reward is a stable bilingual catalog definition: code, name/description, type, required integer points, optional Catalog ProductVariant reference, optional PromotionVersion reference, eligible tier/branch associations, availability interval, redemption limits and active state. Candidate types FREE_PRODUCT, FIXED_DISCOUNT, PERCENTAGE_DISCOUNT, FREE_DELIVERY, EXCLUSIVE_BENEFIT are not approved launch scope.

Use existing Catalog product identity; do not create a duplicate item. Product reward validates branch offering, Inventory availability and fulfillment capability at redemption, but Marketing does not reserve stock itself. Discount/free delivery rewards reuse Promotion/Pricing components. Preserve reward config version in RewardRedemption.

No monetary discount or points are applied by merely viewing/selecting a reward. OQ-MKT-001/005, OQ-INV-001, OQ-FUL-001/002 and OQ-DATA-001 remain open.
