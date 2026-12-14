# Transaction Boundaries and Concurrency

> **Status: Proposed.** Keep database transactions short; do not call remote services inside. Every write checks branch scope and uses idempotency.

| Operation | Atomic rows/locks | Retry and invariant |
| --- | --- | --- |
| Goods receipt post | Lock receipt/PO line, conversion, target balances; create lot, operation, movement, projection and receipt outcome | Unique source key; only accepted compatible quantity |
| Reservation create | Lock eligible balances in stable order; create parent/items/allocations and reserved entries/projection | All-or-nothing candidate; no oversell |
| Reservation confirm | Lock reservation/items; validate payment/order source and stock | Conditional transition; late payment cannot auto-confirm expired hold |
| Reservation consume | Lock allocation and balances; post entries, reduce physical/reserved, update consumed | Unique consumption key; cannot consume twice |
| Release/expire | Lock reservation and balances; release outstanding only | Compare-and-set status; exact-once release |
| Production consume/output | Typed ProductionBatchInput/Output and InventoryOperation/MovementEntry; lock sorted lot balances/reservations | Multi-line atomicity and idempotency per [Phase 4.7 contract](../recipes-production/transaction-boundaries.md) |
| Transfer dispatch | Lock transfer/lines and source; source-to-transit entries | Unique dispatch key; no negative source |
| Transfer receive | Lock receipt/dispatch and transit/destination; reduce transit, add accepted, retain remainder | Received <= dispatched; no duplicate |
| Adjustment/waste | Lock target balance and reservations; approval, movement, projection | Unique source posting |
| Count reconciliation | Lock scope/checkpoint; account for intervening movements; finalize and adjust | One adjustment per result; no stale snapshot |
| Cost update | Lock item/scope/currency plus movement; append cost history | Serialized valuation; no history rewrite |

## Locking

For multi-balance work sort stable keys by item, location, nullable lot (null first), quality state; every operation locks in that order. Lock parent operation/status before child rows consistently. Use PostgreSQL SELECT FOR UPDATE or conditional UPDATE of quantity/version and require expected affected row count. Read-then-write without a lock permits overselling. Unique keys remain final race guard.

READ COMMITTED plus explicit row locks/conditional writes is a candidate. SERIALIZABLE may protect predicates but needs retry on serialization errors. Keep transactions brief, bounded, and free of network/payment/file calls. Retry deadlock/serialization failures only boundedly and only for idempotent commands; never retry business validation failure.

Multi-item/multi-lot reservation is proposed all-or-nothing; rollback every line if one cannot be fulfilled unless partial policy is approved. Source record, operation, movement entries, balance projection, status and outbox (if used) commit together. If domains cannot share the DB, use transactional outbox, idempotent consumer and reconciliation, not claimed distributed atomicity.

## Illustrative guarded update

~~~sql
UPDATE stock_balances
SET reserved_base_quantity = reserved_base_quantity + :requested,
    row_version = row_version + 1
WHERE id = :balance_id
  AND quality_state = 'AVAILABLE'
  AND on_hand_base_quantity - reserved_base_quantity >= :requested;
~~~

Exactly one affected row is expected; zero means contention or insufficient quantity and must recompute/fail. SQL is explanatory only.

PostgreSQL row locks block competing changes to selected rows until transaction end; they do not lock unrelated candidate rows. Prisma 7 supports interactive and serializable transactions; lock SQL may require a parameterized raw query on the same connection. Prisma 8 RC API differs. See [PostgreSQL row locks](https://www.postgresql.org/docs/18/explicit-locking.html), [Prisma 7 transactions](https://www.prisma.io/docs/orm/v7/prisma-client/queries/transactions), [Prisma release status](https://www.prisma.io/docs/orm/release-status).

Trace: NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001; BR-INV-003/005/006/007; WF-005/009/011/013/014.
