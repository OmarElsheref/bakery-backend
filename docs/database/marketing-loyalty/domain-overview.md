# Marketing and Loyalty Domain Overview

> **Status: proposed logical design.** Source requirement classifications remain unchanged.

| Owner | Owns | Reuses / does not duplicate |
|---|---|---|
| Marketing | Campaigns, Promotion definitions/versions, conditions/actions, eligibility, stacking, Coupon definitions/codes/usage, CustomerSegments, referrals and campaign attribution. | Catalog Product/Variant/Category, Branch, CustomerProfile/User, Identity UserConsent, Sales quote/order snapshots. |
| Pricing / Sales | Authoritative quote calculation and accepted commercial Order values, exact line/order discount allocations. | Phase 4.8 PriceQuoteComponent and OrderPriceComponent; no parallel discount amount ledger. |
| Loyalty | LoyaltyProgram, account projection, immutable points transactions/lots/allocations/reservations, tiers and adjustments. | Identity Customer/User; Orders and Finance typed event references. |
| Rewards | Reward configuration and redemption fulfillment record. | Promotion definition for discount/free-delivery benefit; Catalog product identity; Loyalty points ledger. |
| Gift Cards (conditional future) | Stored-value product policy, card identity, immutable value transactions and reservations. | Phase 4.9 Payment/PaymentAllocation/Refund facts; optional Catalog ProductVariant listing; not an ordinary discount or points balance. |
| Identity / Engagement | Authentication, UserConsent, communication preference and unsubscribe evidence. | Marketing reads consent through purpose-scoped contract; no consent copy or send infrastructure. |
| Analytics / Audit | Read models and reviewable actions. | Owner ledgers/events; never writes balances or operational state. |

Marketing evaluates published rule versions and returns typed results to Pricing. Sales stores accepted components; Orders never recompute historical discounts from current rules. Campaign attribution does not prove causal lift. Gift card balances are stored value, not discount, points, settlement or accounting liability valuation.

## Architecture

```mermaid
flowchart LR
  Marketing[Campaigns / promotions / coupons] -->|versioned eligibility result| Pricing[Phase 4.8 Pricing]
  Pricing --> Sales[Quotes and Orders]
  Sales -->|completed/refunded order events| Loyalty[Loyalty ledger]
  Loyalty --> Pricing
  Gift[Proposed gift-card stored value] --> Finance[Phase 4.9 Finance]
  Finance --> Gift
  Identity[User / UserConsent / RBAC] --> Marketing
  Customer[CustomerProfile] --> Sales
  Branch[Branch] --> Marketing
  Catalog[Product / Variant / Category] --> Marketing
  Inventory[Availability contract] --> Rewards[Reward fulfillment]
  Marketing --> Audit[Audit / Analytics]
  Loyalty --> Audit
  Gift --> Audit
```

The system remains a single-business, multi-branch modular monolith. No tenant IDs, marketing send adapters, payment changes, segment jobs, notification infrastructure or dashboards are introduced. Use narrow owner contracts, shared Phase 4.8 IdempotencyKey/DomainEventOutbox and recovery instead of direct cross-domain repository writes.
