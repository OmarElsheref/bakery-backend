# Financial and fulfillment reporting

Reports are read models over Finance and Fulfillment owner facts; they do not write operational ledgers. The formulas below are candidate definitions, not approved accounting or KPI policy. Every amount is reported per currency and half-open reporting period. Never sum currencies without an approved FX rate, source and effective timestamp.

| Measure | Candidate formula and source |
|---|---|
| Total requested payment amount | Sum Payment obligation amounts created in period, grouped by currency and purpose; report active/expired/cancelled separately rather than silently excluding. |
| Authorized amount | Sum verified active authorization amounts less verified voids, expiries and captures against those authorizations at the period cutoff. Authorization is not collection. |
| Captured online amount | Gross sum of verified online CAPTURE transactions by occurred time; show online refunds/chargebacks separately. Do not use settlement payout as capture. |
| Cash collected | Sum verified CASH_RECEIPT transactions by collected time and currency; count the customer receipt once, not subsequent custody handovers. |
| Total refunded amount | Sum successful verified online REFUND and cash CASH_REFUND transactions; distinguish pending/failed requests and provider/cash channel. |
| Net customer collections | Gross captured online + cash receipts − successful refunds − confirmed chargebacks, per currency/period. State whether reversals are included and do not label as revenue/profit. |
| Outstanding order balances | For eligible accepted orders: accepted payable amount after approved revisions/cancellations − allocated successful collections + approved refund/cancel adjustments per Sales/Finance contract. Exclude authorization-only amounts; avoid double count across payment obligations. |
| Payment success rate | Candidate unique eligible obligations with verified collection ÷ eligible obligations reaching a terminal payment outcome in the cohort. Publish alternative attempt-level rate separately if desired; retries must not inflate the obligation denominator. |
| Payment attempt failure rate | Final failed attempts ÷ terminally completed attempts in cohort, grouped by operation kind/provider. Exclude in-flight/unknown until resolved and publish their count. |
| Refund rate | Candidate amount-based ratio: successful refunded amount ÷ captured amount for the same payment cohort/currency; report order-count ratio separately if adopted. |
| Average refund processing time | Average successfulAt − requestedAt for succeeded refunds in cohort; report pending age separately and disclose inclusion of approval wait/provider wait. |
| Provider fees | Sum imported settlement fee rows by provider account/currency/settlement date; show refunds/adjustments separately and do not net into customer price. |
| Expected settlements | Sum matched captures − provider refunds − chargebacks − fees ± documented reserves/adjustments expected for a settlement window. Provider-specific timing/mapping is required. |
| Actual settlements | Sum provider statement payout rows by account/currency/value date. This is transfer evidence, not a new collection. |
| Settlement discrepancies | Sum (actual statement amount − matched expected amount) by currency/batch; also count unmatched, duplicate and amount/currency mismatch items by category. |
| Disputed amounts | Sum currently open dispute principal at period cutoff, grouped by currency and status; do not add chargeback amount twice if also represented in settlement. |
| Pending cash handovers | Count and declared amount of handovers not accepted/resolved at cutoff, grouped by custody endpoints and currency. |
| Cash shortages | Sum positive expected − counted variances at signed-off reconciliation cutoff; report unresolved and approved-adjustment amounts separately. |
| Cash surpluses | Sum positive counted − expected variances; do not synthesize a collection to explain surplus. |
| Completed deliveries | Count Fulfillment records with terminal delivered evidence/time in period, branch and delivery mode; exclude pickup. |
| Completed pickups | Count Fulfillment records with consumed pickup verification or authorized override and terminal pickup time. |
| Failed delivery attempts | Count DeliveryAttempt rows with a controlled unsuccessful outcome; distinct from failed Fulfillment/order count. |
| Average delivery duration | Average deliveredAt − dispatchedAt for eligible completed deliveries; state whether pauses, failed attempts and reassignment gaps are included. |
| On-time delivery rate | Eligible completed deliveries with verified deliveredAt ≤ accepted promisedAt ÷ eligible completed deliveries. Define customer-requested reschedule/cancel and timezone/cohort rules. |
| On-time pickup readiness rate | Eligible pickups with readyAt ≤ accepted pickup promisedAt ÷ eligible pickups expected ready in period; pickup completion time is a separate metric. |
| Delivery agent workload | Count/units assigned, completed and attempted per agent and period; restrict detail access and specify whether counts or capacity units are compared. |
| Slot utilization | Confirmed committed capacity units ÷ declared capacity units for the same slot, branch, dimension and cutoff; exclude expired holds and separately show active temporary holds. |
| Delivery fees by branch | Sum accepted delivery-fee PriceQuoteComponents by confirmed order branch and currency; report gross accepted and later refunded/adjusted components separately. |

Define eligible statuses, cohort date (created, captured, promised, completed or settlement date), time zone, cancellation/reschedule handling, provider account, currency, numerator and denominator before publishing. If a payment-success-and-on-time-delivery metric is used, join typed Order references and state both component definitions; it is not “revenue.”

Mask PII, restrict branch drill-down, report only necessary agent-level data and preserve metric definition/version. Reconciliation status and financial snapshots must state freshness and source. Distinguish cash collected from recognized revenue and profit; no revenue-recognition, tax filing or general ledger is introduced. OQ-FIN-001..007, OQ-FUL-001..004 and OQ-AUD/DATA decisions remain gates.

Traceability: FR-AN-001 and FR-AN-002 are PROPOSED analytics/audit requirements. FR-FIN-004 is PROPOSED for future reporting capability; FR-FIN-006 is TBD for provider/currency/tax/capture/refund/cash policy selection, not a reporting requirement. FR-FUL-003 is TBD for post-checkout branch/mode changes. This document defines no final KPI policy.
