# Constraints and Indexes

## Row-level constraints (candidate)

| Invariant | Proposed enforcement |
|---|---|
| At most one active cart per owner/branch | PostgreSQL partial unique index on `(customer_profile_id, branch_id)` where active; owner must approve scope |
| Cart/cart item versions and quantities positive | `CHECK(version > 0)`, `CHECK(quantity > 0)` |
| Unique option within configuration | Unique key plus composite FK/transaction membership validation |
| Money/currency valid | Exact `numeric`, uppercase supported currency FK/check after Finance approves set; no generic approved scale yet |
| Quote expires after creation | `CHECK(expires_at > created_at)` |
| One quote/order conversion | Unique CheckoutSession/Order source FK and unique accepted quote conversion |
| Order number and revision unique | Unique `public_order_number`; unique `(order_id, revision_number)` |
| Cancellation/return request positive | Row CHECK; aggregate eligibility requires lock/transaction |
| Idempotency scoped unique | Unique `(actor_scope, operation_scope, key_hash)` |
| Inventory operation unique | Unique source operation on Sales reference; Inventory owns authoritative reservation/movement uniqueness |
| Customer/branch/cart ownership alignment | Composite FKs if matching unique parent key exists; otherwise same-transaction validation |

## Cross-row invariants

Checks cannot safely enforce aggregate sums across multiple rows without a controlled transaction, trigger, or deferred custom constraint. Serialize active cancellation/return quantities against an OrderItem; verify `cancelled <= ordered`, `fulfilled <= ordered-cancelled`, and approved return <= eligible fulfilled minus prior returns. Component allocations must sum exactly to their source discount/fee and order totals. Quote/session/cart versions and customer/branch equality must agree. Idempotent external resource operation references must reconcile with owning domain result. No cross-row trigger is proposed yet; choose only after PostgreSQL/Prisma versions and transaction owner are pinned.

## Query-driven indexes

| Query | Candidate index |
|---|---|
| Customer's active carts | partial unique active `(customer_profile_id, branch_id)`; `(customer_profile_id,status,last_activity_at DESC)` |
| Expiring carts/sessions/quotes | `(status,expires_at)`; quote `(status,expires_at)` |
| Cart items and config | `(cart_id,created_at)`; unique config fingerprint within cart |
| Customer order history | `(customer_profile_id,created_at DESC,id)` |
| Branch order queue | `(branch_id,commercial_status,created_at)` |
| Order status/date | `(commercial_status,created_at)`; history `(order_id,created_at)` |
| Product sales | `(product_variant_id,created_at)` only if confirmed report query warrants |
| Cancellation/return queue | `(status,requested_at)` and `(order_id,created_at)` |
| Inventory/production linkage | `(order_item_id,status)` and each typed reservation/production FK |
| Date reporting | Branch/date event index or partition/projection after measured workload; avoid speculative redundant indexes |
| Checkout recovery | `(status,started_at)`; idempotency `(status,lease_expires_at)` |

PostgreSQL partial indexes, exclusion constraints (if eventually needed), checks, deferrable constraints and triggers need custom SQL migrations and review; Prisma schema syntax alone may not represent all. Do not index unrestricted customer text/PII. Every index needs a query and write/storage cost. See [Phase 4.1 standards](../constraints-and-indexes.md).
