# Marketing, Promotions, Loyalty, Referrals, and Gift Cards — Phase 4.10

> **Status: proposed database design for review.** Documentation only: no API, service, job, executable schema, migration, seed, marketing integration, message delivery, payment processing, or application behavior is added.

## Scope and status

Phase 4.10 models campaign/promotion configuration, versioned rules, targeting/stacking, coupon codes/usage limits, segmentation, points, tiers, rewards, referrals and a conditional gift-card stored-value capability. It reuses Phase 4.8 pricing/order snapshots and consent authorities, Phase 4.9 payments/refunds, and existing Catalog, Customer, Branch, Inventory, Identity and Audit owners. Requirement statuses and OQs remain unchanged.

FR-MKT-003 approves only authenticated access to loyalty. FR-MKT-001 is DESIGN_DERIVED display scope. FR-MKT-002 and FR-MKT-004 are PROPOSED; FR-MKT-005 is TBD. OQ-MKT-001..005 remain OPEN. Paid gift cards, referrals, tiers, advanced/dynamic segmentation and unapproved promotion types are proposed/future capabilities; no financial, legal, consent or accounting decision is inferred.

## Candidate count

The source lists 43 names. This design evaluates them and retains 42 concepts by consolidating CouponRedemption into PromotionRedemption as the single applied-use ledger; a coupon use is a PromotionRedemption with coupon/code/reservation references. This avoids double-counting one discount. The coupon-redemptions document explains the consolidated contract. GiftCardProduct, GiftCard, GiftCardTransaction and GiftCardReservation are proposed future entities conditional on Finance/Legal approval; the count includes them as candidates, not approved launch scope.

## Reading order

1. Domain and campaign setup: [overview](domain-overview.md), [campaigns](marketing-campaigns-schema.md), [lifecycle](campaign-lifecycle.md), [channels](campaign-channels-schema.md).
2. Promotion design: [promotions](promotions-schema.md), [versioning](promotion-versioning.md), [conditions](promotion-conditions.md), [actions](promotion-actions.md), [targeting](promotion-targeting.md), [stacking](promotion-stacking.md), [pricing integration](pricing-engine-integration.md).
3. Coupons and segments: [coupon definitions](coupons-schema.md), [codes](coupon-codes-schema.md), [reservations](coupon-reservations.md), [redemptions](coupon-redemptions.md), [concurrency](coupon-concurrency.md), [segments](customer-segments-schema.md), [segmentation rules](segmentation-rules.md), [memberships](segment-memberships.md).
4. Loyalty, tiers, and rewards: [programs](loyalty-programs-schema.md), [accounts](loyalty-accounts-schema.md), [transactions](loyalty-transactions-schema.md), [earning rules](loyalty-earning-rules.md), [redemption rules](loyalty-redemption-rules.md), [point lots](loyalty-point-lots.md), [allocations](loyalty-point-allocations.md), [reservations](loyalty-point-reservations.md), [expiry](points-expiration.md), [refunds and reversals](loyalty-refunds-and-reversals.md), [tiers](membership-tiers-schema.md), [tier benefits](membership-tier-benefits.md), [tier history](membership-tier-history.md), [adjustments](loyalty-adjustments.md), [rewards](rewards-schema.md), [reward redemptions](reward-redemptions.md).
5. Referrals and gift cards: [referral programs](referral-programs-schema.md), [attribution](referral-attribution.md), [rewards](referral-rewards.md), [gift-card products](gift-card-products-schema.md), [cards](gift-cards-schema.md), [transactions](gift-card-transactions.md), [reservations](gift-card-reservations.md), [payment integration](gift-card-payment-integration.md).
6. Cross-cutting controls: [events and recovery](domain-events-and-recovery.md), [authorization and security](authorization-and-security.md), [fraud prevention](fraud-prevention.md), [privacy and consent](privacy-and-consent.md), [audit and retention](audit-and-retention.md), [analytics](marketing-loyalty-analytics.md).
7. Reference and review: [ERD](marketing-loyalty-erd.md), [entity dictionary](entity-dictionary.md), [constraints and indexes](constraints-and-indexes.md), [transaction boundaries](transaction-boundaries.md), [illustrative Prisma models](proposed-prisma-models.md), [60 worked examples](business-examples.md), [requirements traceability](requirements-traceability.md), [open decisions](open-decisions.md).

OQ-MKT-001..005 and related Sales/Catalog/Finance/Organization/Engagement/Data/Audit/Operations questions remain open. Do not hardcode the example earning/redemption rates, twelve-month expiry, stacking, tier thresholds or attribution windows. No Phase 4.11 work is started.

### Phase 4.11 forward reference

Content may display published Promotion and campaign references, while Marketing remains the eligibility/use owner. Notifications consume only approved owner events and recheck Identity UserConsent at send time; campaign or loyalty membership is not consent. Customer segment facts do not become a Notification audience unless privacy/purpose rules are approved. Gift cards remain separate from custom deposits and Finance payment allocation. OQ-MKT-001..005, OQ-ENG-002, OQ-DATA-001, and related Finance/Marketing questions remain open. See [Phase 4.11](../content-notifications-audit/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.