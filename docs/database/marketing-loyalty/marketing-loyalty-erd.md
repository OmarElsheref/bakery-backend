# Marketing, Loyalty and Gift Card ERDs

Diagrams describe proposed logical relations. Catalog, Identity, Sales, Finance, Inventory and Branch are owner targets; cross-module arrows are not approval for shared repository writes or physical FKs.

## Campaigns and promotion versions

```mermaid
erDiagram
  MARKETING_CAMPAIGN ||--o{ CAMPAIGN_PROMOTION : associates
  PROMOTION ||--o{ CAMPAIGN_PROMOTION : featured
  PROMOTION ||--o{ PROMOTION_VERSION : versions
  PROMOTION_VERSION ||--o{ PROMOTION_CONDITION : defines
  PROMOTION_VERSION ||--o{ PROMOTION_ACTION : acts
  MARKETING_CAMPAIGN ||--o{ CAMPAIGN_CHANNEL : uses
```

## Targeting and stacking

```mermaid
erDiagram
  PROMOTION_VERSION ||--o{ PROMOTION_PRODUCT : targets
  PROMOTION_VERSION ||--o{ PROMOTION_CATEGORY : targets
  PROMOTION_VERSION ||--o{ PROMOTION_BRANCH : targets
  PROMOTION_VERSION ||--o{ PROMOTION_SEGMENT : targets
  CUSTOMER_SEGMENT ||--o{ PROMOTION_SEGMENT : matches
  PROMOTION_VERSION ||--o{ PROMOTION_STACKING_RULE : constrains
  PROMOTION_VERSION ||--o{ PROMOTION_REDEMPTION : applied
```

## Coupons and usage

```mermaid
erDiagram
  COUPON ||--o{ COUPON_CODE : issues
  COUPON ||--o{ COUPON_RESERVATION : limits
  COUPON_CODE ||--o{ COUPON_RESERVATION : reserved
  COUPON_RESERVATION o|--o| PROMOTION_REDEMPTION : confirms
  COUPON_CODE o|--o{ PROMOTION_REDEMPTION : used_by
  COUPON ||--o{ COUPON_STATUS_HISTORY : history
  CUSTOMER_PROFILE ||--o{ PROMOTION_REDEMPTION : customer_use
  ORDER o|--o{ PROMOTION_REDEMPTION : accepted_order
```

CouponRedemption is consolidated: PromotionRedemption is the one usage record for automatic and coupon-based applications.

## Segments and memberships

```mermaid
erDiagram
  CUSTOMER_SEGMENT ||--o{ SEGMENT_RULE : configured
  CUSTOMER_SEGMENT ||--o{ CUSTOMER_SEGMENT_MEMBERSHIP : includes
  CUSTOMER_PROFILE ||--o{ CUSTOMER_SEGMENT_MEMBERSHIP : member
```

## Loyalty accounts, transactions and point lots

```mermaid
erDiagram
  LOYALTY_PROGRAM ||--o{ LOYALTY_ACCOUNT : enrolls
  CUSTOMER_PROFILE ||--o{ LOYALTY_ACCOUNT : owns
  LOYALTY_ACCOUNT ||--o{ LOYALTY_TRANSACTION : ledger
  LOYALTY_TRANSACTION ||--o| LOYALTY_POINT_LOT : earns
  LOYALTY_POINT_LOT ||--o{ LOYALTY_POINT_ALLOCATION : allocated
  LOYALTY_TRANSACTION ||--o{ LOYALTY_POINT_ALLOCATION : consumes
  LOYALTY_ACCOUNT ||--o{ LOYALTY_POINT_RESERVATION : holds
```

## Earning/redemption rules and tiers

```mermaid
erDiagram
  LOYALTY_PROGRAM ||--o{ LOYALTY_EARNING_RULE : earns_by
  LOYALTY_PROGRAM ||--o{ LOYALTY_REDEMPTION_RULE : redeems_by
  LOYALTY_PROGRAM ||--o{ LOYALTY_TIER : defines
  LOYALTY_TIER ||--o{ LOYALTY_TIER_BENEFIT : grants
  LOYALTY_ACCOUNT ||--o{ LOYALTY_TIER_HISTORY : changes
  LOYALTY_TIER o|--o{ LOYALTY_TIER_HISTORY : selected
  LOYALTY_ACCOUNT ||--o{ LOYALTY_ADJUSTMENT : adjusts
  LOYALTY_TRANSACTION o|--o| LOYALTY_ADJUSTMENT : posts
```

## Rewards

```mermaid
erDiagram
  REWARD ||--o{ REWARD_REDEMPTION : selected
  LOYALTY_ACCOUNT ||--o{ REWARD_REDEMPTION : redeems
  LOYALTY_POINT_RESERVATION o|--o| REWARD_REDEMPTION : holds
  LOYALTY_TRANSACTION o|--o| REWARD_REDEMPTION : consumes_points
  ORDER o|--o{ REWARD_REDEMPTION : fulfills
```

## Referral programs and attribution

```mermaid
erDiagram
  REFERRAL_PROGRAM ||--o{ REFERRAL_CODE : issues
  CUSTOMER_PROFILE ||--o{ REFERRAL_CODE : owns
  REFERRAL_CODE ||--o{ REFERRAL : attributes
  CUSTOMER_PROFILE ||--o{ REFERRAL : refers
  CUSTOMER_PROFILE ||--o{ REFERRAL : referred
  ORDER o|--o{ REFERRAL : qualifies
  REFERRAL ||--o{ REFERRAL_REWARD : issues
```

## Gift cards and Finance

```mermaid
erDiagram
  GIFT_CARD_PRODUCT ||--o{ GIFT_CARD : issues
  GIFT_CARD ||--o{ GIFT_CARD_TRANSACTION : posts
  GIFT_CARD ||--o{ GIFT_CARD_RESERVATION : reserves
  CHECKOUT_SESSION o|--o{ GIFT_CARD_RESERVATION : checks_out
  PAYMENT_TRANSACTION o|--o{ GIFT_CARD_TRANSACTION : verifies_tender
  REFUND o|--o{ GIFT_CARD_TRANSACTION : credits
```

Gift card entities are conditional future scope; their links to Phase 4.9 Finance are typed contracts pending owner review.

## Complete owner dependency map

```mermaid
flowchart LR
  Identity[Identity UserConsent / RBAC] --> Marketing[Marketing rules and segments]
  Customer[CustomerProfile] --> Marketing
  Branch[Organization Branch] --> Marketing
  Catalog[Catalog product/variant/category] --> Marketing
  Marketing -->|eligibility and version| Pricing[Phase 4.8 pricing]
  Pricing -->|quote/order snapshots| Sales[Sales]
  Sales -->|completed/refund facts| Loyalty[Loyalty ledger]
  Loyalty -->|points/reward result| Pricing
  Marketing -->|consent-gated channel contract| Engagement[Future Phase 4.11]
  Reward[Rewards] --> Inventory[Inventory availability/reservation]
  Gift[Conditional Gift Card] --> Finance[Phase 4.9 Finance/payment/refund]
  Analytics[Analytics/Audit] <-- Marketing
  Analytics <-- Loyalty
  Analytics <-- Gift
```

No Phase 4.11 notification schema, dashboard or provider integration is finalized.
