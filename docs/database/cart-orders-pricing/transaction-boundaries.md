# Transaction Boundaries and Concurrency

Transactions are bounded around authoritative Sales rows and explicit owner commands. Do not hold a database transaction open during payment, remote service or message-broker calls. If all owners share one database and one process, an application-level unit may be possible only when it calls each owner contract and all rows are on the same connection; that deployment/contract is not yet decided.

| Operation | Local atomic boundary | Concurrency/recovery |
|---|---|---|
| Create cart | Insert cart + active uniqueness claim | Partial unique index; return existing only under approved policy |
| Add/merge item | Conditional Cart version update + item/options write | Row lock/optimistic version; unique merge key; retry conflict |
| Edit cart | Expected version update + selection changes + invalidate quote | Lost update gets conflict; validate options server-side |
| Quote | Read consistent cart version + inputs; persist immutable quote/items/components | Fingerprint and algorithm version; no remote lock; stale quote on mismatch |
| Accept quote/session | Lock or compare cart version; insert session and idempotency claim | Unique accepted conversion and idempotent retry |
| Place order | Local: create order/snapshots/history/outbox + unique conversion | Atomic DB transaction; deterministic lock order; same-key replay |
| Reserve stock/capacity/coupon | Owning Inventory/Production/Marketing atomic command(s) | Idempotent source operation; multi-owner saga and compensation |
| Confirm order | Sales state/history/outbox plus acknowledged refs | Reconcile owner outcomes; do not confirm unavailable resources |
| Change/cancel/return | Lock order/item; append workflow and exact affected quantities | Version/conditional update, unique operation, serializable scope only if needed |
| Commercial adjustment | Permission/approval + component/history | Unique operation; atomic sum reconciliation |

Prefer PostgreSQL row-level lock on the aggregate for destructive competing commands; optimistic compare-and-swap for cart edits; atomic conditional Inventory reservation for scarce stock. Deterministic lock order: Cart/Order, line IDs ascending, then typed owner commands in a fixed Inventory -> Production -> Marketing/Finance order only if those contracts share transaction. Use bounded retry on deadlock/serialization conflicts with idempotency key. Never retry non-idempotent provider calls blindly. External work uses outbox/saga and reconciliation.

Protect duplicate active carts, lost cart updates, stale price acceptance, duplicate order conversion, negative/oversold stock, capacity oversell, coupon limit races, duplicate cancellation and duplicate adjustments. Inventory controls stock invariant; Production controls capacity; Marketing coupon limits; Finance payment claims. Trace NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001, NFR-DATA-001, OQ-INV-001..003, OQ-PROD-004, OQ-MKT-004.
