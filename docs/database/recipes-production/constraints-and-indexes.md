# Constraints and Query-Driven Indexes

> Proposed PostgreSQL target; no DDL or migration is created.

## Row-level / referential constraints

| Invariant | Candidate enforcement |
| --- | --- |
| Recipe/version identity | Unique non-recycled recipe code; unique `(recipe_id,version_number)`; positive output/batch bounds |
| Exact output compatibility | Composite FK from order item/batch output `(recipe_version_id,inventory_item_id)` to RecipeOutput; typed InventoryItem FK |
| Unit compatibility | UnitOfMeasure FK plus dimension-aware composite keys; exact conversion snapshot; trigger/transaction for cross-table constraints |
| Released immutability | DB privilege denies update/delete on released child facts; controlled lifecycle event/command can append successor events only |
| No cyclic step/BOM graph | Serialized recursive CTE/graph validator at release; ordinary CHECK cannot validate recursive graph |
| Valid output/input split | Nonnegative quantities; accepted/rejected/quarantined <= produced; cross-row sum validated transactionally |
| Batch/order reconciliation | Sum actual outputs by item/version <= approved order plan or authorized variance; transactionally locked aggregate |
| Resource availability | Exclusion constraint for exclusive resource intervals; serialized capacity-rule lock and interval peak-sum validation for pooled resources |
| Branch employee scope | Typed Branch/EmployeeBranchAssignment FKs; effective membership date check inside transaction |
| Version interval conflict | Unique version number and exclusion/serialized range check for overlapping releases within same Recipe family |
| One posting/source retry | Unique idempotency/source key and unique Inventory MovementEntry FK per production input/output effect |
| Quality value shape | Exactly one typed value matching template item type; required-result and quantity reconciliation at check completion |
| Cost integrity | Exact numeric and currency; unique typed source/category; signed corrections require adjustment reference/permission |
| Exactly one typed owner/target | CHECK over nullable typed FKs for status event, source, resource kind; no polymorphic ID |
| Safe delete | RESTRICT all historical FKs; archive stable definitions; no cascading deletion of released/posting evidence |

Cross-row aggregates cannot be guaranteed by ordinary PostgreSQL CHECK. Use one transaction, row locks/unique keys, or reviewed constraint triggers. Application pre-check alone is unsafe under concurrency.

## Candidate indexes

- Recipe: unique code; active/classification admin query. RecipeVersion `(recipe_id,version_number DESC)`, status/effective interval; RecipeOutput `(inventory_item_id,recipe_version_id)`; RecipeIngredient `(inventory_item_id,recipe_version_id)`.
- BOM: child recipe version/output item lookup; step dependencies predecessor and successor; option rules `(configuration_version_id,option_value_id,recipe_version_id)`.
- Orders/batches: `(branch_id,execution_state,due_at)`, `(production_order_item_id,created_at)`, `(recipe_version_id,created_at)`, unique batch/order numbers and idempotency.
- Actual inventory: unique movement entry; input `(inventory_lot_id,batch_id)`, output `(inventory_lot_id,batch_id)`; follow existing Inventory movement/lot indexes rather than duplicate them.
- Schedule/resource: branch/start/end/status; schedule revision unique; typed resource/status/time partial indexes; GiST range exclusion only for exclusive resources.
- Quality: branch/status/time, batch/time, output/time, template version/check time.
- Cost: batch/currency/category/time; unique source; summary revision; rate scope/effective period.
- Employee: branch/date/status/employee; labor employee/time; material plan branch/as-of/status and requirement item/plan.

Column order follows observed filters/sort; avoid duplicating unique/PK indexes. Validate with representative EXPLAIN and measured cardinality before retaining optional indexes.

## PostgreSQL / Prisma compatibility

Candidate PostgreSQL features: exact `numeric`, composite and partial unique keys, range types/exclusion constraints, CHECKs, row locks, recursive CTEs, generated/immutable history policy, and optional `btree_gist`. Server version and extension availability are not selected. Complex exclusion/recursive constraints may need reviewed custom SQL. Prisma does not model every constraint or lock; illustrative models are not validated. Pin a supported GA ORM/server combination before executable schema work. See [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html), [range types](https://www.postgresql.org/docs/current/rangetypes.html), [explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html), [Prisma release status](https://www.prisma.io/docs/orm/release-status), and [Prisma indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes).
