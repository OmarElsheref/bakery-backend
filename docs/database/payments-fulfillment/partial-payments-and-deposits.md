# Partial payments and deposits

Deposits are a possible payment purpose, not an approved rule. If accepted, represent the original quoted obligation and its due portions explicitly through typed references to the accepted quote/order revision; do not infer deposit percentages in the database. Each Payment can be allocated across the permitted obligation components, and a later balance payment is a separate obligation or installment according to the approved policy. Store immutable amount, currency, purpose, and source revision snapshots.

For a custom order revision that changes payable value, Sales owns the accepted commercial revision and Finance receives a typed request to collect the resulting delta. Do not rewrite the prior payment or accepted quote. Enforce that captured/collected allocations plus any valid authorized amount do not exceed the current collectible amount under concurrency control; define treatment of an overpayment, cancellation, and deposit refund by explicit policy.

Partial payment, installments, multiple tenders, non-refundable deposits, due dates, and custom creation rules all require OQ-FIN-004/006/007, OQ-CUSTOM-001..004, and related Sales decisions. Examples in this phase are illustrative only and do not establish a percentage or eligibility rule.
