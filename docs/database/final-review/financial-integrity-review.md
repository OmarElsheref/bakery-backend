# Financial integrity review

## Ownership and records

Finance is the sole owner of payment obligations, provider attempts, verified transactions, allocations, refunds, disputes, settlement/reconciliation, cash collection and custody. Sales owns accepted commercial order totals and price snapshots. Custom Creations may state a proposed deposit term in an immutable QuotationVersion, but collected value is represented only by Finance.

## Amount invariants

- Store amounts as exact NUMERIC values with an explicit currency code. No common precision/scale is approved.
- Keep currency on every financial fact and require compatible currencies for addition/allocation unless an approved FX record exists.
- Quote and Order totals reconcile from subtotal, discount, tax, delivery and other typed components; accepted snapshots are never recomputed from current catalog rules.
- Payment allocation cannot exceed its verified transaction or obligation. Refund cannot exceed the refundable captured/collected amount net of prior refunds/disputes and owner-approved adjustments.
- Record positive magnitudes with a typed transaction direction/kind where proposed; corrections append a compensating fact instead of editing the original.
- Order, Payment, PaymentAttempt, PaymentTransaction, Refund, Dispute, Settlement and Cash custody have distinct lifecycles. One status does not stand in for another.
- Provider operations are outside database transactions. Verify signature, provider account, amount, currency, event uniqueness and source obligation before posting a verified fact.

## Calculation boundaries

| Calculation | Owner/source | Open policy |
|---|---|---|
| Catalog base and option price inputs | Catalog versions/branch offer | OQ-CAT-001..003; currency scope. |
| Accepted order subtotal/discount/fee/tax snapshot | Sales server-side PriceQuote and Order components | OQ-SALES-001..003, OQ-FIN-001/002, OQ-MKT-001. |
| Captured/collected amount and payment balance | Finance transactions and allocations | Provider, cash, capture timing: OQ-FIN-001..006. |
| Custom requested deposit | QuotationVersion terms, not a money ledger | Required amount/timing/refundability: OQ-CUSTOM-001..004 and OQ-FIN-004/006. |
| Refund amount | Finance verified source and Refund | Partial/refund order, disputes, cancellation: OQ-FIN-006/007. |
| Supplier cost and inventory value | Procurement quoted price / Inventory cost history | Costing method, landed cost, currency: OQ-INV-005, OQ-FIN-001. |
| Cost of goods sold/gross margin | Not a finalized accounting model | Accounting sign-off and transaction/cost treatment required. |

## Readiness

Exact rounding mode, per-line versus aggregate rounding, supported currencies, tax/invoice rules, cash reconciliation, provider selection, deposit policy, and costing method are explicit blockers. These documents do not claim formal accounting or tax compliance.
