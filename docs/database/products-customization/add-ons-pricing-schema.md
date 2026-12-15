# Add-on Pricing Basis

> **Status: Proposed semantics for review.** OQ-CAT-001 and BR-PRC-007 remain open. These definitions are explicit so the owner can accept, reject, or replace them.

## Reuse option values

Catalog add-ons (candle, calligraphy card, gift wrap) use `OptionGroup`/`OptionValue` and versioned `ProductOptionValue` rather than a duplicate `AddOn` table. Product mapping supplies its exact adjustment and basis. Zero-cost values are first-class. The adjustment is a nonnegative exact decimal in the product's configured currency; if future policy allows negative adjustments, final quoted unit/line total must be checked to remain nonnegative, and the adjustment must not be confused with a promotion.

## Candidate supported bases

| Basis | Proposed meaning for a configured selected value | Example for quantity `q` |
| --- | --- | --- |
| `PER_UNIT` | Charge the adjustment once for each product unit containing that selected value. | `delta × q` |
| `PER_SELECTION` | Charge for each selected occurrence inside each configured product unit. Selection multiplicity is explicit; if the customer selects a value quantity `n`, charge `delta × n × q`. | `delta × n × q` |
| `PER_LINE` | Charge once for the selected value on the Sales order line, independent of product quantity. | `delta` |

`PER_ORDER` is deliberately omitted. Order-level setup fees/charges belong to Sales/Finance and require a separate approved basis. `PER_UNIT` and `PER_SELECTION` can appear equivalent when a value is selected at most once; retain both only if OQ-CAT-001 confirms the distinction, otherwise collapse the vocabulary before schema implementation. Maximum product quantity is OQ-SALES-001 and is not invented here. All calculations use exact decimal/integer minor units only after explicit currency scale/rounding policy is approved.

## Variant interaction

A size or other variant-defining choice is included in the sellable `ProductVariant` price. Its configured option adjustment must be zero. Optional add-ons add once according to the selected basis. Do not both select an 8-inch priced variant and add the 8-inch delta again. Promotions, coupon reductions, loyalty redemption, taxes, payment fees, and delivery fees are outside this model. Final transaction snapshots and client-price freshness are proposed in [Phase 4.8 Sales](../cart-orders-pricing/pricing-architecture.md).

## Validation requirements

When a future quote is built, the server loads the active published configuration, validates selected IDs and quantities, obtains the effective variant price and adjustments, applies quantity semantics, and returns a quote with a configuration/version reference. A client-supplied price or total is never trusted (BR-PRC-001). Whether the quote can become an order if prices/config change and for how long is unresolved by OQ-SALES-002. This phase implements no pricing engine.

**Trace:** FR-CAT-004/005/008; BR-PRC-001/002/003/004/006/007/008; WF-004; SCR-009; OQ-CAT-001/002, OQ-SALES-001/002.

