# Catalog Transaction Boundaries and Concurrency

> **Status: Proposed future write boundaries.** No transaction, service, or database code is implemented.

## Atomic workflows

| Workflow | Atomic writes and invariants | Concurrency/race control |
| --- | --- | --- |
| Category create/reparent/archive | Validate parent existence and active state; reject cycle; preserve ProductCategory links; update order/parent and audit together | Lock a stable tree coordination key or affected ancestors in deterministic order; recursive recheck inside transaction. A row CHECK only blocks direct self-parent. |
| Product creation | Insert draft Product, initial configuration draft if desired, first status-history event, actor audit reference | Unique code/slug plus idempotency at the future command/API boundary; no public visibility before full publication. |
| Product configuration edit | Create/edit one mutable draft and its children; check optimistic `revision`; retain published revision unchanged | Compare-and-swap on revision; explicit editor conflict response. Never update published children in place. |
| Default/required option changes | Update mapping/value flags and validate cardinality, defaults and active rule graph | Lock configuration version; revalidate every row before commit/publish. Unique partial index only ensures at most one default, not a valid full set. |
| Variant create/change | Insert ProductVariant and ProductVariantValue rows, recompute canonical sorted combination digest | Lock product/revision; unique `(product_id, combination_key)` is final race guard; compare actual pair set after digest collision. |
| Price change/schedule | Insert immutable price row, close prior effective interval, link new config revision and actor | Lock `(variant,currency)` (and product config); validate non-overlap in transaction; exclusion constraint is preferred backstop. |
| Configuration publication | Verify expected draft revision, all children/defaults/rules/variants/prices/assessments, transition old/new effective versions, synchronize prices, and publish atomically | Product-level lock or serializable transaction; unique current-published guard; optimistic revision token; rollback entire publication on any failure. |
| Product/variant primary media switch | Validate replacement active media in same product/variant scope; clear old primary and set new primary | Scope-level row lock; partial unique index is final protection. Retain old media as nonprimary/history. |
| Branch offering enable/disable | Verify Product/Branch exist and policy allows; update BranchProduct, optional variant rows, actor/audit facts | Lock parent BranchProduct before child changes; unique `(branch,product)`; branch lifecycle is rechecked at use time. |
| Product/category archive/restore | State transition, append history, disable or reconcile current publication/branch offerings, preserve all historical references | Product-level lock; compare expected status/revision; no cascade delete. Owner decides whether branch rows are explicitly disabled or publication state alone blocks exposure. |

## Integrity responsibility split

**Database:** PK/FK, stable-code uniqueness, duplicate-junction protection, valid scalar ranges, status vocabulary, paired-null scope shape, same-parent composite relations, one-active-primary partial uniqueness, nonoverlapping price exclusion where supported, and immutable-history permissions.

**Transactional application/domain validation:** category/bundle cycle detection; exact default/required set; option rule satisfiability; cross-row ProductConfigurationVersion completeness; selecting only currently published/available values; consistent currency; variant canonical key construction/collision check; publication lifecycle; compatibility with ProductType; Branch/Product active state; coordinated authorization/audit. Validate inside the write transaction, not only in a prior request/preview.

**Later owning domains:** current stock and reservation, recipe/production capacity, opening hours, delivery/pickup serviceability, cart price freshness, final quote/order snapshots, promotions/tax/loyalty/payment. Catalog transaction must not mutate those domains' ledgers.

## Lock ordering, retries, and audit

Use stable lock order (Product, configuration version, then variant/currency, then child row) to reduce deadlocks. Keep transactions short and avoid provider/media network I/O while locks are held. On serialization/deadlock retry, retry only an idempotent domain command with bounded policy and re-read/revalidate all assumptions. A unique-constraint conflict should be translated to a safe domain conflict, not leaked as SQL. Every sensitive admin publication/price/lifecycle action should append actor, time, target, reason where justified, and correlation/audit evidence using the established safe logging/audit boundary. Logs are not a replacement for business history.

No specific isolation level is selected; verify constraints with independent concurrent connections once a database is chosen. In-memory tests alone cannot prove PostgreSQL locking semantics.

