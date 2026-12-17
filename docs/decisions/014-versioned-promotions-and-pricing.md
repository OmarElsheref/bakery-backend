# ADR 014: Versioned promotion rules and pricing snapshots

- **Status:** Proposed for owner review
- **Date:** 2026-12-17
- **Scope:** Marketing promotion configuration, quote evaluation boundary, and accepted discount snapshots
- **Supersedes:** None; complements [ADR 009](009-cart-orders-pricing-architecture.md)

## Context

Promotions can change between quote and order confirmation. Sales already proposes `PriceQuoteComponent` and `OrderPriceComponent` as the financial snapshots and owns exact quote arithmetic. A second applied-discount ledger in Marketing would create competing totals. Supported actions, stacking, priority, currency/rounding, funding, and offer attribution still depend on open questions including OQ-MKT-001, OQ-SALES-002/003, and OQ-FIN-001/002.

## Proposed decision

1. Published `PromotionVersion` rules are immutable. Editing creates a new draft/version; every quote result identifies the exact version evaluated.
2. Promotion conditions and actions are bounded, typed, declarative records. Do not execute arbitrary SQL, scripts, user-provided expressions, or unbounded rule trees.
3. Marketing owns eligibility and rule interpretation; Sales owns authoritative arithmetic, line allocation, totals, quote freshness, and immutable accepted price snapshots.
4. Record each accepted discount amount once in the Phase 4.8 quote/order price-component snapshots. `PromotionRedemption` records promotion/version use and typed links, but is not a second amount authority.
5. Revalidate eligibility at confirmation. A changed rule version, cart, branch, fulfillment mode, or target eligibility requires a refreshed quote rather than mutation of the accepted snapshot.
6. Campaign placement/attribution may be linked where approved. Campaign budget, sponsor funding, tax order, and priority are not inferred from configuration.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Mutable rules reused by old quotes | Makes historical decisions impossible to reproduce. |
| Store discount totals in Marketing and Sales | Creates duplicate money authority and reconciliation ambiguity. |
| Arbitrary executable rules | Expands injection, denial-of-service, audit, and reproducibility risks. |
| Trust client-submitted amounts | Allows tampering and bypasses current eligibility. |

## Consequences and gates

Version lifecycle, deterministic evaluator inputs, and traceable quote components are required. Owner approval is still needed for stacking/priority, eligible amount basis, caps, rounding, coupon reservation timing, order/reversal policy, currency/tax and campaign funding. No promotion behavior is implemented by this ADR.

## Related

- [Phase 4.10 pricing integration](../database/marketing-loyalty/pricing-engine-integration.md)
- [Phase 4.10 promotion versioning](../database/marketing-loyalty/promotion-versioning.md)
- [Phase 4.8 quote components](../database/cart-orders-pricing/price-quote-components.md)
- [ADR 009](009-cart-orders-pricing-architecture.md)
