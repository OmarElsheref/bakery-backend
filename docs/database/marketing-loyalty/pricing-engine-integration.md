# Pricing engine integration

Reuse Phase 4.8 Pricing: Sales canonicalizes inputs; Marketing evaluates published rules and returns a deterministic result; Pricing owns arithmetic; Sales writes immutable PriceQuote/PriceQuoteItem/PriceQuoteComponent and OrderPriceComponent snapshots. No second price engine, discount amount ledger or applied-promotion table is added.

Marketing result includes PromotionVersion/action, campaign attribution candidate, eligible line IDs, exact amount/rate, currency, basis, cap, sequence/priority and evaluation fingerprint. Phase 4.8 PriceQuoteComponent stores the accepted result; OrderPriceComponent preserves it. PromotionRedemption is use/attribution evidence and points to quote/order component; it is not a second amount authority.

Allocate order discounts over eligible lines using Pricing's accepted deterministic algorithm, assign rounding remainder consistently and reconcile exactly. Free delivery maps to Fulfillment's quote component; tax remains Finance policy. Recompute at checkout; changed result requires customer acceptance. Partial refunds use original component allocations, never current rules. OQ-MKT-001/004, OQ-FIN-001/002, OQ-SALES-002 and NFR-TX-001 apply.
