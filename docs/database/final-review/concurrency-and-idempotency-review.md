# Concurrency and idempotency review

| Race/failure | Proposed protection | Recovery and gate |
|---|---|---|
| Concurrent stock checkout/production claim | Inventory atomic conditional reservation at item/location/lot/quality grain; unique operation key | Retry bounded serialization/deadlock; return unavailable after recheck. OQ-INV-001/002. |
| Duplicate order/late checkout retry | Sales idempotency key scoped by actor/use case; unique conversion reference | Replay prior outcome; reconcile owner reservations before creating a second order. |
| Duplicate/late payment callback | Provider-scoped unique event/operation; signature/amount/currency verification; immutable transaction | Persist verified fact once; query provider for unknown result; never trust client callback fields. |
| Duplicate allocation/refund | Finance unique source operation; serialize remaining capture/refundable amount | Reject over-allocation; compensation is a new fact. OQ-FIN-004/006. |
| Coupon over-redemption | Reservation against usage limit under conditional update/row lock; unique operation and redemption | Expire/release by state transition; reconcile counters to reservation/redemption facts. |
| Loyalty double-spend | Atomic point-lot allocation/reservation and immutable transaction | Unique earn/redeem source event; reverse via compensating transaction. |
| Gift-card double-spend | Same as stored-value balance serialization, only after approval | Not launch-ready; legal/accounting and payment integration gates remain open. |
| Duplicate goods receipt/production consumption/transfer receipt | Unique owner operation/source-line key and Inventory movement idempotency | Retry returns stored outcome; reconcile physical evidence before correction. |
| Concurrent quotation acceptance/revision | Compare expected version, lock quote aggregate, verify immutable hash/expiry, unique acceptance/order conversion | Exactly one acceptance/conversion wins; competing request gets conflict and refresh. |
| Concurrent publication/setting update | Aggregate lock or optimistic row_version; unique schedule/effective scope | New content/settings version on rollback; no historical rewrite. |
| Worker crash or expired lease | Claim/lease with attempt sequence and stable event/job ID; consumer dedupe | Reclaim lease; inspect side-effect result; replay only with reconciliation. |
| Deadlocks and serialization failures | Deterministic lock order, short transactions, bounded retries for safe/idempotent DB work | Do not blindly retry provider calls; record exhausted retry and alert owner. |

PostgreSQL row locks, conditional updates, SKIP LOCKED, partial uniqueness, transaction isolation and SQL constraints require server-version review and independent-connection integration tests in Phase 5+. Exactly-once delivery across external systems is not promised; the design targets at-least-once dispatch with idempotent effect and reconciliation.
