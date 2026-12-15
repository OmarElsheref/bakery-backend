# Pricing Calculation Rules

The following is a deterministic proposed sequence. Component bases and policy values require owner approval.

1. Verify owner, branch, active Product/Variant, effective UTC Catalog price, configuration version and currency.
2. Canonicalize selections; validate membership, requiredness, min/max, compatibility, quantities and custom text.
3. Resolve variant base price. Variant-defining size is already included; do not add that delta again.
4. Apply configured option basis: candidate `PER_UNIT = delta × line quantity`; `PER_SELECTION = delta × occurrence count × line quantity`; `PER_LINE = delta once per option row`. OQ-CAT-001/BR-PRC-007 remain TBD; merge redundant bases if owner chooses.
5. Calculate line merchandise subtotal and preserve each option component.
6. Ask Marketing to evaluate promotion/coupon eligibility and stacking. Store the returned source/version/result; do not mutate usage counters from cart code.
7. Allocate eligible order-level discounts to lines with a deterministic approved rule and preserve exact original and allocated amounts.
8. Apply approved delivery/packaging/service fees and tax basis/rates from their owning domains. No tax policy or engine is invented here.
9. Round only at approved currency scale/mode; reconcile components and line allocations exactly to quote total. Reject mixed currency.
10. Persist immutable inputs and calculation algorithm version. Recompute at checkout; changed inputs require new customer acceptance.

Discount cannot exceed its eligible basis and no result is negative unless an explicit credit policy exists. Fees are not payments, taxes are not inferred from category, and calculations never use binary float. Illustrative worked arithmetic is in [business examples](business-examples.md).
