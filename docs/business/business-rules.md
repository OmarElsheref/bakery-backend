# Proposed Business Rules

Rules below are **PROPOSED** unless their classification says otherwise. A rule refines a requirement but does not create approval. Screen sample values are illustrative. Related requirement IDs link to the [functional register](functional-requirements.md); open questions are in [the register](open-questions.md).

## Product, options, and pricing

| ID | Class | Rule | Trace |
| --- | --- | --- | --- |
| BR-PRC-001 | PROPOSED | The backend is the authoritative source for product prices, adjustments, discounts, fees, and totals. Never trust a client-submitted price or total. | FR-CAT-005, FR-SALES-004 |
| BR-PRC-002 | PROPOSED | Product option groups and values are configurable; validate that each selection belongs to the selected product and is currently available. | FR-CAT-004, FR-CAT-008 |
| BR-PRC-003 | PROPOSED | Validate option-group requiredness and minimum/maximum selections on the server before quoting or ordering. | FR-CAT-008 |
| BR-PRC-004 | PROPOSED | Calculate every price adjustment server-side from a versioned/authoritative product configuration. | FR-CAT-005, FR-SALES-004 |
| BR-PRC-005 | PROPOSED | Preserve the charged unit price, discount/tax/fee basis, option labels/values, and relevant product snapshot on the order line. | FR-SALES-005 |
| BR-PRC-006 | PROPOSED | Use exact decimal or integer minor-unit arithmetic with explicit currency scale and rounding rules; never use binary floating-point for money. | FR-FIN-006, FR-SALES-005 |
| BR-PRC-007 | TBD | Decide whether add-on pricing is per product unit, per order, per selected option, or tiered. | FR-CAT-008; OQ-CAT-001 |
| BR-PRC-008 | DESIGN_DERIVED | The cake screen may show a 6-inch included size, 8-inch +240 EGP, 10-inch +520 EGP, fillings/add-ons at the supplied sample values, and a 32-character inscription example. These are fixture-level examples, not global catalog policy. | FR-CAT-004, FR-CAT-009 |
| BR-PRC-009 | PROPOSED | If branch price overrides are approved, resolve price using a documented precedence and retain the applied branch price snapshot. | FR-CAT-007; OQ-ORG-002 |

## Inventory and procurement

| ID | Class | Rule | Trace |
| --- | --- | --- | --- |
| BR-INV-001 | PROPOSED | Track stock by branch and stock location; a business-wide aggregate must not replace location-level availability. | FR-INV-002 |
| BR-INV-002 | PROPOSED | Record stock changes as traceable movements with source, destination/reason, quantity, unit, actor, time, and related business operation. | FR-INV-003 |
| BR-INV-003 | PROPOSED | Do not permit negative stock by default. Any exception requires an explicit permission, reason, and audit record. | FR-INV-005 |
| BR-INV-004 | PROPOSED | Track lot/batch and expiry for applicable perishable ingredients; use FEFO as the recommended consumption order when quality and recipe constraints permit. | FR-INV-004 |
| BR-INV-005 | PROPOSED | Reservation and release must be explicit stock movements/states with a defined owner and expiry policy; cancellation/expiry must not silently strand stock. | FR-INV-005; OQ-INV-002 |
| BR-INV-006 | PROPOSED | Prevent concurrent orders from overselling the same branch/location stock using an approved atomic transaction/concurrency strategy. | FR-INV-005 |
| BR-INV-007 | PROPOSED | A branch transfer must record source dispatch and destination receipt separately so in-transit stock is not counted as available at both locations. | FR-INV-006 |
| BR-INV-008 | PROPOSED | Goods receipt quantities must reconcile to purchase order items; over/short/damaged goods require an exception reason and appropriate permission. | FR-PROC-003 |
| BR-INV-009 | PROPOSED | Unit conversion is allowed only through explicit compatible-unit definitions and approved precision/rounding rules. | FR-INV-002; OQ-INV-006 |
| BR-INV-010 | PROPOSED | Waste, spoilage, expiry, and adjustment are distinct reasoned movement types for reporting and audit. | FR-INV-003, FR-INV-004 |
| BR-INV-011 | PROPOSED | Low-stock alerts use configurable branch/location thresholds; alert delivery channel and deduplication are not yet specified. | FR-INV-007 |
| BR-INV-012 | TBD | Select the costing method and treatment of supplier price changes, landed cost, waste, and inventory valuation. | FR-INV-008; OQ-INV-005 |

## Recipes and production

| ID | Class | Rule | Trace |
| --- | --- | --- | --- |
| BR-PROD-001 | PROPOSED | A released recipe defines ingredient quantities, compatible units, expected yield, and the product/size context it produces. | FR-PROD-001 |
| BR-PROD-002 | PROPOSED | Production records planned and actual ingredient consumption, output, yield variance, and waste as separate facts. | FR-PROD-002 |
| BR-PROD-003 | PROPOSED | Recipe versions used by a production batch/order must remain identifiable after future recipe edits. | FR-PROD-001, FR-PROD-005 |
| BR-PROD-004 | PROPOSED | Estimated cost and actual cost must be distinguishable and traceable to the cost basis used. | FR-PROD-003 |
| BR-PROD-005 | PROPOSED | Ready-made and made-to-order products must have explicit availability/production behavior, not an implicit status derived only from the product title. | FR-PROD-004; OQ-PROD-001 |
| BR-PROD-006 | TBD | Define how to record rework, substitutions, partial batches, yield variance, and recipe release approval. | FR-PROD-005; OQ-PROD-002 |

## Orders, pricing, and payments

| ID | Class | Rule | Trace |
| --- | --- | --- | --- |
| BR-SALES-001 | APPROVED | Checkout requires an authenticated customer. | FR-SALES-001 |
| BR-SALES-002 | PROPOSED | Revalidate product/options, branch availability, quantity, price, discounts, fulfillment, and customer eligibility on the server before order confirmation. | FR-SALES-004 |
| BR-SALES-003 | PROPOSED | Keep order status and payment status independent; a payment callback alone must not apply an unrelated order transition. | FR-SALES-006, FR-FIN-002 |
| BR-SALES-004 | PROPOSED | Preserve historical price and option snapshots so later catalog edits cannot rewrite the commercial meaning of an existing order. | FR-SALES-005 |
| BR-SALES-005 | PROPOSED | Require idempotency or equivalent duplicate detection for checkout submission and other sensitive retryable operations. | FR-SALES-006; NFR-IDEMP-001 |
| BR-FIN-001 | APPROVED | Support both cash and online payment methods. | FR-FIN-001 |
| BR-FIN-002 | PROPOSED | Verify online payment outcomes through a trusted server-side provider confirmation, not a client redirect alone. | FR-FIN-003 |
| BR-FIN-003 | PROPOSED | Deduplicate provider callbacks and preserve each verified payment event for reconciliation. | FR-FIN-002, FR-FIN-003 |
| BR-FIN-004 | PROPOSED | Never persist raw card PAN/CVV or equivalent sensitive payment credentials. | FR-FIN-005 |
| BR-FIN-005 | PROPOSED | Cancellation must explicitly decide the order transition, stock release, payment void/refund, and customer communication consequences. | FR-SALES-007, FR-FIN-004 |
| BR-FIN-006 | PROPOSED | Refunds must reference the original transaction and be subject to scoped permissions, idempotency, and audit. | FR-FIN-004 |
| BR-FIN-007 | TBD | Define provider, authorization/capture timing, cash collection confirmation, refund eligibility, tax, and invoice rules. | FR-FIN-006; OQ-FIN-* |

## Promotions, loyalty, customer data, and branches

| ID | Class | Rule | Trace |
| --- | --- | --- | --- |
| BR-MKT-001 | PROPOSED | Coupon validity, date, product/branch/customer eligibility, usage caps, and remaining uses are checked server-side at quote and confirmation. | FR-MKT-002 |
| BR-MKT-002 | TBD | Define whether discounts stack, priority among offers, and whether coupon use is reserved during checkout. | FR-MKT-005; OQ-MKT-001 |
| BR-MKT-003 | PROPOSED | Loyalty earn/redeem changes are recorded as a balanced, auditable ledger; do not mutate a displayed balance without a transaction record. | FR-MKT-004 |
| BR-MKT-004 | PROPOSED | Only authorized roles may adjust loyalty balances; customer self-service is limited to approved earn/redeem rules. | FR-MKT-004; OQ-MKT-002 |
| BR-CUS-001 | PROPOSED | A customer may access or mutate only their own profile, addresses, favorites, cart, orders, and loyalty activity. | FR-CUS-001..004 |
| BR-ORG-001 | APPROVED | Branches belong to one business; never introduce tenant IDs, tenant isolation middleware, or SaaS subscription logic. | FR-ORG-001 |
| BR-ORG-002 | PROPOSED | Shared product definitions may be used across branches, while inventory and availability remain branch-specific. | FR-CAT-007, FR-INV-002 |
| BR-ORG-003 | PROPOSED | Enforce branch scope server-side for staff actions; ignore client-supplied branch context unless the actor is authorized for it. | FR-ORG-003 |
| BR-ORG-004 | TBD | Define branch selection, branch-specific price policy, fulfillment availability, delivery zones, and preparation capacity behavior. | FR-ORG-004, FR-FUL-002/003; OQ-ORG-* |
| BR-CUSTOM-001 | PROPOSED | A custom quote is not an accepted order until the customer accepts its terms and required deposit/payment policy is satisfied. | FR-CUSTOM-002/003; OQ-CUSTOM-* |
| BR-AUD-001 | PROPOSED | Sensitive changes include actor, action, target, branch, time, and a reason where applicable; secrets and raw payment details are excluded. | FR-AN-002, NFR-LOG-002 |

## Rule application

Before coding a rule, resolve any linked TBD item or explicitly accept a bounded interim policy. Tests should cover both allowed and rejected transitions, concurrent operations where relevant, and historical data invariants. Do not encode the reference cake's sample prices as application-wide constants.
