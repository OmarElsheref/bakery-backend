# Transaction boundary matrix

Transactions are owned by an application use case/domain owner. Provider, email/SMS, storage, and other network effects occur outside an open database transaction and require idempotent reconciliation.

| Operation | Owner / atomic local writes | Lock/isolation and idempotency | External effect/recovery |
|---|---|---|---|
| Registration/verification/password reset | Identity user/identifier/token/history | Unique canonical identifier; token operation key; bounded retry | Email/SMS after commit; expire/reconcile challenge; anti-enumeration. |
| Refresh rotation | Identity session and token lineage/revocation | Row lock or compare-and-swap; one-use token key | Return response only after commit; retry cannot resurrect predecessor. |
| Role/branch assignment or termination | Identity grant plus Organization eligibility history, coordinated by owner commands | Scope revalidated in same use case; idempotent command | Audit after/with commit per accepted audit contract. |
| Product/config publication | Catalog version/pointer/history | Aggregate serialization and optimistic version | Cache/event after commit; retry by operation ID. |
| Purchase approval/commit | Procurement revision, approval facts and outbox | Policy/version check, deterministic aggregate lock | Supplier communication after commit; failed send reconciled. |
| Goods receipt | Procurement receipt context + Inventory receipt command/operation/movement/balance | Unique receipt line/operation; Inventory serializes balance grain | Retry same operation; no duplicate physical receipt. |
| Stock reservation/release/consume | Inventory reservation/allocation/movement/balance | Atomic conditional update; lock grain; idempotency key; fixed lock order | Owner acknowledgement persisted; expiry is a transition, not delete. |
| Production completion/transfer/count adjustment | Production work fact plus Inventory movement command; owner transaction where same DB contract permits | Unique production operation/source movement; deterministic lock ordering | Reconcile ambiguous cross-owner response; compensating movement for correction. |
| Checkout/order creation | Sales quote validation, order snapshots/history, idempotency and outbox | Cart/order version check; inventory/production owner claims; no broad cross-domain lock | Commit before payment call; retry converges to one order/reservation. |
| Payment verification/refund | Finance attempt/event/transaction/allocation/refund facts | Unique provider event/operation; serialize remaining collectible/refundable amount | Provider call/callback outside local transaction; reconcile unknown provider outcome. |
| Coupon/loyalty/gift value | Marketing reservation/use or ledger allocation | Atomic limits and balance/lot availability; unique operation | Return source result; compensate with typed reversal. Gift card blocked pending approval. |
| Custom quotation acceptance/conversion | Custom acceptance and Sales-owned order conversion linked uniquely | Exact version/hash, unexpired state, operation idempotency | Finance/Production follow separate owner commands after commit. |
| Review/content publication | Review/content version pointer plus history/audit/outbox | Aggregate lock/version compare; validate current target/state | Invalidate cache/notify after commit; replay idempotently. |
| File finalization/access | FileVersion scan state or restricted audit record | Exact digest/version check; owner access check | Storage/scanner outside transaction; reconcile result before publication. |
| Setting change | SystemSettingVersion, current pointer/row version, audit/outbox | Compare-and-swap, no overlapping effective version | Consumer side effects after commit; rollback creates a new version. |
| Privacy export/deletion review | DataPrivacyRequest decision and owner-scoped subrequests | Verify subject and holds; do not lock all domains at once | Produce restricted File/export; partial completion is recorded, not cascaded. |
| Audit and outbox persistence | Source state + same-transaction audit/outbox where policy requires | Same local transaction; bounded payload | Dispatch only committed events; consumer effect and ProcessedEvent atomic locally. |

## Cross-domain limit

Without an approved shared transaction contract, cross-domain steps are a coordinator/saga with idempotent commands and compensation. Do not claim a distributed transaction. Never keep database locks open while waiting on a provider or storage service.
