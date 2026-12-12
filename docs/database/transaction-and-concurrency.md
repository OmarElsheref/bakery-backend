# Proposed Transaction and Concurrency Conventions

> **Status: PROPOSED — owner review required.** Isolation level, reservation policy, and retry rules must be chosen per workflow after owner decisions and database-version selection.

## Transaction boundary

Use one database transaction for the database state changes that together implement one business use case and must either all commit or all roll back. Keep the transaction focused and short. Validate remote input and perform non-database preparation before entering it where safe; do not call payment, email, SMS, delivery, or other remote services while holding row locks or an open transaction.

An API request is not automatically one transaction if it contains unrelated actions. A transaction should follow the invariant and domain ownership boundary, not the shape of a controller. When a workflow spans asynchronous services, use explicit state transitions, durable messages/outbox patterns, and reconciliation rather than pretending a distributed transaction exists.

## Isolation and locking

PostgreSQL commonly uses `READ COMMITTED` by default, but that does not make every multi-statement read-then-write workflow safe. Choose between conditional atomic updates, row-level locks, optimistic version checks, and stronger isolation based on the invariant and contention.

- **Conditional update:** place the expected state/available quantity in the update predicate and inspect the affected row count. This can make a simple compare-and-change atomic.
- **Pessimistic row lock:** lock a known row when a scarce resource is allocated or coordinated across multiple updates. Acquire locks in a consistent order to reduce deadlocks.
- **Optimistic version:** include an integer version/updated value in the write predicate and reject/retry on conflict; suited to low-contention edits where user conflict can be surfaced.
- **Serializable transaction:** useful for some predicate/range invariants, but may abort and require safe retry. It is not a universal performance or correctness switch.

Select the minimum isolation/locking mechanism that proves the invariant, then test concurrent interleavings against PostgreSQL itself. A process-local mutex is not a substitute when there are multiple application instances.

## Inventory and finite capacity

OQ-INV-001/002/003 define reservation timing, release, oversell, and negative-stock exceptions. Until resolved, this document only describes candidate implementation patterns. A future reservation should atomically verify availability and create/consume reservation state so two checkouts cannot both claim the last unit. Possible patterns include a guarded balance update with a database condition, a locked balance row plus reservation insert, or a ledger allocation model. The data model must define what is counted as available (on hand, reserved, damaged, in transit, expiry-held) and exactly when reservations expire or release.

Transfers and production consume/produce stock across related facts. Record all required movement rows and status changes in one transaction where they share the same database and invariant; do not expose a partially dispatched/received movement. An in-transit stage can be an explicit business state, but its quantity semantics require approval. Production consumption should go through the inventory ownership contract described in [domain boundaries](../architecture/domain-boundaries.md).

## Money, coupons, loyalty, and payments

- Create orders/prices using server-calculated snapshots, and write associated records atomically once business policy defines which transitions are atomic.
- Coupon usage and finite reward balances need a concurrency-safe consume/reserve operation, unique/idempotent redemption facts, and a defined reversal path. OQ-MKT-001..005 remain open.
- Payment-provider calls occur outside a DB transaction. Persist an attempt/state, call the provider, then validate the signed response/webhook and atomically record a unique provider event and allowed state transition. OQ-FIN-003..007 determine exact provider, capture, cash, cancellation, and refund flows.
- Treat webhook deliveries as at-least-once. Store a provider event identifier under a uniqueness rule after signature/ownership verification; process duplicates idempotently. Keep amount, currency, and order/payment association consistent, and reconcile uncertain outcomes instead of charging or refunding twice.
- For a durable event that must be published after a successful database commit, consider a transactional outbox. Consumers should have an inbox/deduplication key. These are proposed patterns, not installed infrastructure.

## Idempotency

Sensitive commands should have a caller/request idempotency strategy scoped to the actor and operation, with a unique database constraint that protects against concurrent duplicate submissions. Persist the normalized request fingerprint and final outcome only if the use case requires replaying the original response; define key expiry and conflict behavior. Apply this to checkout/payment/refund, coupon consumption, and loyalty movements where applicable. Do not assume the current HTTP request ID is an idempotency key: it is newly generated per request and has different semantics.

## Deadlocks, serialization failures, and retries

Deadlocks and serialization failures are expected possibilities under contention. Keep lock ordering consistent and transactions short. Retry only known transient database conflicts, with a small bounded attempt count, backoff/jitter, and metrics. Retry the whole transaction, not a fragment, and only when the operation is idempotent or all effects are inside the rolled-back transaction. Do not retry validation, authorization, unique business-key conflicts, or unknown errors as though transient. Never repeat an external payment call inside a retry loop.

## Audit and consistency

When one action changes durable domain state and emits an audit/outbox fact, write them atomically where possible so there is no committed business action without its required durable event. Avoid logging or publishing before commit as if the action succeeded. For non-critical telemetry, eventual consistency may be acceptable only if documented. Audit immutability and retention remain unresolved under OQ-AUD-001/002.

## Required future tests

Before implementation is accepted, add database integration/concurrency tests that use independent connections and prove: only one winner claims scarce capacity; duplicate idempotency keys do not duplicate effects; a rollback leaves no partial facts; payment/webhook replay is safe; deadlock/serialization retry is bounded; and ledgers reconcile to derived balances. Unit tests alone cannot prove database locking semantics. These are future acceptance expectations, not tests added in Phase 4.1.

## References

- [PostgreSQL transaction isolation](https://www.postgresql.org/docs/current/transaction-iso.html)
- [PostgreSQL explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [PostgreSQL MVCC](https://www.postgresql.org/docs/current/mvcc.html)
- [Prisma ORM transactions](https://www.prisma.io/docs/orm/prisma-client/queries/transactions)
