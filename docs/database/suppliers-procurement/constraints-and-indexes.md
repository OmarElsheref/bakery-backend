# Procurement Constraints and Indexes

> **Status: Proposed PostgreSQL protections.** Indexes follow expected queues/reconciliation; validate plans and DDL against pinned PostgreSQL/Prisma versions.

## Integrity constraints

| Invariant | Proposed protection | Constraint vs transaction boundary |
| --- | --- | --- |
| Supplier and document references remain stable | Unique `supplier_code`; restrictive Supplier/actor FKs; archive status | DB unique/FK; lifecycle transition in transaction. Registration numbers remain optional and not globally unique. |
| At most one active primary contact per supplier | Partial unique `(supplier_id) WHERE is_primary AND archived_at IS NULL` | DB partial unique; confirm Prisma/version syntax. |
| At most one active primary address by type | Partial unique `(supplier_id,address_type) WHERE is_primary AND archived_at IS NULL` | DB partial unique; key changes if global-primary policy is approved. |
| Supplier item and pack mapping are unique | Unique `(supplier_id,supplier_item_code)` and `(supplier_id,ingredient_id,purchase_unit_id,packaging_key)` | DB unique plus future Ingredient/UOM FKs. |
| One globally preferred active supplier item per Ingredient | Partial unique on `ingredient_id` when preferred, active and not archived | Proposal only; if preference is branch-specific, replace with branch-scoped preference model. |
| Effective approved supplier prices do not overlap | Exclusion over `(supplier_ingredient_id,currency_code,tstzrange(...,'[)'))` filtered to APPROVED; or key lock/check/close/insert | PostgreSQL-specific; exclusion may need `btree_gist`; application pre-check alone is race-prone. |
| PO, receipt, return numbers are unique | Unique `purchase_order_number`, `receipt_number`, `return_number` | DB unique; allocate sequence/counter inside transaction, tolerate gaps. |
| Revision sequence is unique and historical | Unique `(purchase_order_id,revision_number)`; self-link same PO | DB; allocate with PO row lock and optimistic `row_version`. |
| Revision has no duplicate stable line | Unique `(revision_id,purchase_order_item_id)` plus composite same-PO FKs | DB FK/unique. |
| Commercial totals and quantities are valid | Numeric checks for positive ordered/delivered/returned amounts, nonnegative price/discount/tax/totals, positive conversion and date periods | DB scalar checks; total formula and currency reconciliation in transaction. Precision/scale TBD. |
| Approval policy scope unambiguous | Scope/null checks; one active version for a scope/currency/instant via partial exclusion/unique as appropriate; unique version/step/threshold | DB for scalar/uniqueness; policy precedence selection in transaction. |
| Approval decisions cannot duplicate | Unique `(revision_id,approval_step_id,approval_slot)`; optional unique `(revision_id,step_id,decided_by_user_id)` for distinct actors | DB unique; same branch/permission, requester separation and all-slots completion in authorization transaction. |
| Revision approval applies to exact terms | Composite references from Approval to revision, policy version and policy step; revision immutable after submit | DB ownership; transaction verifies all required slots before commitment. |
| Receipt retry does not post twice | Unique `(branch_id,creation_idempotency_key)`, unique posting key and Inventory posting reference | DB unique; same transaction/outbox ensures Inventory idempotency. |
| Receipt is authorized by exact committed line | Composite FKs receipt → PO/revision/supplier/branch; item → receipt/revision item/stable PO item | DB composite FK; committed revision check and unit conversion validate transactionally. |
| Receipt quantity matches lots and inspections | Lot rows sum to item-delivered quantity when lot tracking applies; effective inspection accepted+rejected+pending reconciles to delivered | Aggregate/cross-row checks require transaction/trigger or validated query; do not rely on row CHECK alone. |
| Cumulative accepted quantity is within commitment | Lock PO revision item; sum accepted, pending, rejected and canceled dispositions in compatible base units; reject excess without exception | Transaction-level serialization; DB unique idempotency as backstop. |
| Discrepancy evidence is retained | Restrictive composite FKs, typed discrepancy/state checks, immutable expected/actual fact | DB FK/check; resolution is a separate authorized event. |
| Returns cannot exceed eligible accepted stock | Lock Inventory lot and return source; compare accepted quantity less prior dispatched and active reserved returns | Inventory-owned concurrency boundary; Procurement verifies authoritative result, no duplicate stock decrement. |
| PO/return state and history remain consistent | Header update plus append-only status-history row in same transaction | DB FK/append-only permissions; transition graph in application. |

## Query-driven index plan

- Supplier admin: unique supplier code; `(supplier_status,supplier_code)` only if status queue needs it. Contact/address indexes by supplier and active status. Document review queue `(supplier_id,verification_status,expiry_date)`.
- Sourcing: `(ingredient_id,item_status,supplier_id)` and `(supplier_id,item_status,ingredient_id)`; price lookup `(supplier_ingredient_id,currency_code,price_status,effective_from DESC)`.
- Buyer queues: `(branch_id,lifecycle_status,created_at DESC)`; `(supplier_id,created_at DESC)`; revisions `(purchase_order_id,revision_number DESC)`; approval queue `(assigned_approver_user_id,decision_status,created_at)` and `(branch_id,decision_status,created_at)`.
- Receipt reconciliation: `(purchase_order_id,received_at,id)`, `(purchase_order_revision_item_id,goods_receipt_id)`, `(goods_receipt_id,inspection_status/created_at)` as exact design permits; discrepancy `(branch via PO,resolution_status,reported_at)`. Avoid indexing every child FK twice where a leading composite/unique covers it.
- Lot trace: supplier lot+expiry, InventoryLot reference; return source item/lot and status; return status event `(return_id,effective_at DESC,id)`.
- All indexes are workload-driven; no global KPI index on unrestricted notes or document names. Search/report read models are separately optimized after measurement.

## PostgreSQL and Prisma compatibility

`CHECK`, composite/partial unique, exclusion constraints, range operators, exact `numeric`, and restrictive FKs are PostgreSQL features, but not every feature has portable Prisma schema support. The project has no pinned Prisma/PostgreSQL version. As of the reviewed release notes, Prisma 7 is GA and supports partial indexes behind a Preview feature; Prisma 8 is still a release candidate and its index API may change. Verify after selecting versions. See [Prisma release status](https://www.prisma.io/docs/orm/release-status), [Prisma 7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes), and [Prisma 8 release-candidate index announcement](https://www.prisma.io/changelog/2026-08-02). Exclusion constraints, range indexes, expression predicates and complex composite FKs may need reviewed SQL migrations. No extension is assumed installed.

