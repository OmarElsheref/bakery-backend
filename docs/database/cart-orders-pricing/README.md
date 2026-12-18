# Cart, Orders, and Pricing Database Design — Phase 4.8

> **Status: proposed design for review.** This phase creates documentation only. No API, application behavior, dependency, database schema, or migration is implemented.

## Scope

This design documents authenticated carts, product customization selections, server-authoritative quotes, checkout, immutable commercial orders, revisions, cancellation/returns, and typed integration boundaries to Catalog, Marketing, Inventory, Production, Finance, and Fulfillment. It preserves the approved one-business/multiple-branch architecture and all existing requirement and open-question statuses.

The proposed Sales/checkout design evaluates 30 entities: 28 retained candidate entities after consolidating `OrderItemSnapshot` into `OrderItem` and choosing a view instead of a stored `OrderFinancialSummary`, plus two justified additions (`OrderRevisionItem` for normalized changed-line history and `DomainEventOutbox` for atomic publication intent). The count includes the centralized cross-domain `IdempotencyKey`; responsibilities are in [entity dictionary](entity-dictionary.md). All values and example policies remain proposals where source requirements are proposed or TBD.

## Reading order

1. [Domain overview](domain-overview.md), [carts](carts-schema.md), and [cart lifecycle](cart-lifecycle.md).
2. [Pricing authority](pricing-architecture.md), [calculation sequence](pricing-calculation-rules.md), [money](monetary-precision-and-rounding.md), [quotes](price-quotes-schema.md), and [coupon contract](coupon-integration.md).
3. [Checkout sessions](checkout-sessions-schema.md), [validation](checkout-validation.md), [attempts](checkout-attempts-schema.md), and [idempotency](idempotency-schema.md).
4. [Orders](orders-schema.md), [items](order-items-schema.md), [snapshots](order-snapshots.md), [lifecycle](order-status-lifecycle.md), [revisions](order-revisions-schema.md), [cancellation](order-cancellations-schema.md), and [returns](order-returns-schema.md).
5. Cross-domain contracts: [Inventory](inventory-allocation-integration.md), [Production](production-requirements-integration.md), [reservation timing](reservation-timing.md), [Finance](payment-integration-boundaries.md), [Fulfillment](fulfillment-integration-boundaries.md).
6. [ERDs](cart-orders-pricing-erd.md), [constraints and indexes](constraints-and-indexes.md), [transaction boundaries](transaction-boundaries.md), [illustrative Prisma](proposed-prisma-models.md), [48 examples](business-examples.md), [traceability](requirements-traceability.md), and [open decisions](open-decisions.md).

## Decision and implementation gates

The design deliberately leaves currency/scale/tax, cart retention/quantity, option rules, coupon stacking, reservation timing, order transition policy, payment capture/refund, fulfillment slots, and privacy retention open. See [open decisions](open-decisions.md) for exact IDs and blockers. PostgreSQL and Prisma versions are not pinned; Prisma examples are not validated and must not be copied into executable schema. The follow-on [Phase 4.9 Payments, Refunds, Fulfillment, and Cash Management design](../payments-fulfillment/README.md) now documents proposed owner contracts without implementing runtime behavior or closing these questions.

### Phase 4.10 forward reference

Marketing evaluates versioned promotions/coupons and returns eligibility to Sales; Sales alone calculates, allocates, and snapshots the accepted discount in existing `PriceQuoteComponent`/`OrderPriceComponent` records. `CartCouponApplication` remains an input, and one `PromotionRedemption` captures applied use without a second amount ledger. Points may affect a quote only under approved conversion rules; conditional gift cards are stored-value tender coordinated with Finance, not price discounts. OQ-MKT-001..005 and relevant Sales/Finance/Catalog decisions remain open. See [Phase 4.10 pricing integration](../marketing-loyalty/pricing-engine-integration.md).

### Phase 4.11 forward reference

Custom Quotation/QuotationVersion is distinct from ordinary PriceQuote. Following exact customer acceptance, the proposed Sales command creates one pending/unconfirmed Order and immutable OrderItem snapshot linked to the acceptance; Sales remains sole commercial order owner. Finance records deposits only through PaymentTransaction/PaymentAllocation; a pending order does not release Production or Inventory. Any later terms change uses a new quotation acceptance and Sales OrderRevision. OQ-CUSTOM-001..004, OQ-SALES-002/003, OQ-FIN-001..007 remain open. See [Phase 4.11 order integration](../content-notifications-audit/deposit-and-order-integration.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.