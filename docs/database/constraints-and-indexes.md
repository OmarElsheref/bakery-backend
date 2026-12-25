# Proposed Constraints and Indexes

> **Status: PROPOSED — owner review required.** Indexes require workload evidence; no business schema or executable index is defined here.

**Phase 5.6.1 foundation exception:** FS-017 approves named primary/foreign/unique/not-null/check/partial-unique and justified standard index invariants for the eight foundation models. For Prisma v7, partial-index authoring uses the `partialIndexes` Preview feature and PostgreSQL CHECK authoring is not available in Prisma schema; custom SQL is preferred where needed, with migration/catalog drift verification. This is an implementation-design note, not a new generator preview setting. See the [final foundation constraint registry](final-review/foundation-schema-final-specification.md#6-constraint-and-index-registry).

## Constraints: durable correctness

Application validation should reject bad requests clearly, but it can be bypassed by concurrent requests, scripts, alternate writers, or future integrations. Use database constraints as the final guard for invariants the database can express locally.

The following PostgreSQL fragment is **illustrative only**. It is not a migration or complete schema; `example_orders` is a fictional parent table, the numeric precision is intentionally undecided, and `uuidv7()` requires PostgreSQL 18 or later:

```sql
-- Documentation example only. Do not run as a project migration.
CREATE TABLE example_order_lines (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  order_id uuid NOT NULL REFERENCES example_orders(id) ON DELETE RESTRICT,
  quantity numeric NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ix_example_order_lines_order_id_created_at
  ON example_order_lines (order_id, created_at);
```

The sample shows how a type, foreign key, local check, explicit delete action, and query-shaped index can work together. It does not decide the project's UUID generator, quantity unit/scale, timestamp authority, parent lifecycle, or whether this index is justified by an approved query.

| Constraint | Use it for | Example concept |
| --- | --- | --- |
| `PRIMARY KEY` | Stable row identity and referenced key | One immutable `id` per row |
| `NOT NULL` | Required value | Every stock movement has a quantity and event time |
| `FOREIGN KEY` | A referenced row must exist | An order line refers to an existing order |
| `UNIQUE` | A key or combination must not duplicate | One relationship row for an employee/branch pair under a defined active-history policy |
| `CHECK` | Row-local range or combination rule | Quantity strictly positive for a movement record |
| Exclusion/range constraint | Specialized non-overlap invariant, only when PostgreSQL feature and domain fit are approved | Prevent conflicting reservations in a time range |

Constraints need domain semantics. For example, a nonnegative inventory balance is not enough to prevent overselling if two transactions both read the same old balance. A check constraint only sees the row state at the point of each write; a transaction/locking/atomic-update strategy is also required. Use `CHECK` for row-local conditions, not cross-row aggregates or cross-table rules.

Prefer a named constraint for migration review and stable diagnostics. On a large live table, assess lock and validation behavior before adding a constraint. A future migration may add a constraint as `NOT VALID`, repair/backfill data, then validate, depending on PostgreSQL feature support and operational review.

## Unique constraints and soft deletion

If a record is soft-deleted, decide whether a former key can be reused. A normal `UNIQUE(email)` still includes soft-deleted rows; a partial unique index can enforce uniqueness only where `deleted_at IS NULL`. That choice affects account recovery, historical references, and privacy. Do not solve it before identity and deletion policies are approved.

Partial and expression indexes may need custom SQL migrations and may not be fully represented or round-tripped by the selected Prisma version. Keep a catalog of such indexes, verify them against the live schema, and detect migration drift.

## Index design workflow

1. Record the query: caller, filter predicates, sort, pagination, expected cardinality, and frequency.
2. Identify likely access paths: primary key, unique lookup, FK traversal, date-range/reporting, and approved status/scope filters.
3. Choose the smallest useful index and column order. For a B-tree composite index, leftmost columns and equality/range/order patterns matter; `(branch_id, created_at)` is not interchangeable with `(created_at, branch_id)` for every query.
4. Check whether a primary key or unique constraint already creates an index. Foreign keys do not necessarily create an index on the referencing columns in PostgreSQL.
5. Compare `EXPLAIN (ANALYZE, BUFFERS)` plans against representative data in a safe environment; remember tiny test databases often lead to sequential scans even when an index is useful in production.
6. Measure write/storage/vacuum impact and document ownership. Every index is extra work for inserts/updates/deletes.

Use PostgreSQL B-tree by default for equality, range, and ordered lookup. Consider GIN for a measured JSONB/full-text/array access pattern, GiST/SP-GiST or BRIN for a specific operator/data distribution, and partial indexes for a stable predicate. Do not add a specialized index based only on a column's data type.

## Composite, covering, and partial indexes

- Put equality/scope filters before range or ordering columns only when the real query pattern supports that order. Test the actual query and selectivity.
- A unique composite index enforces a business key only if that key is stable and the null semantics are understood. Use `NOT NULL` on key components where uniqueness must always apply.
- `INCLUDE` columns can allow index-only scans in some cases but enlarge indexes and depend on visibility-map conditions. Add only after plan evidence.
- Partial index predicates should be simple and stable, such as active records, and should match query predicates. A parameterized predicate may not let the planner prove the match in every plan.
- Unique partial indexes are useful for one-active-row patterns but must be coordinated with soft deletion, status transitions, and concurrency rules.

## Indexes on references and deletes

Add indexes on referencing FK columns when joins, parent deletion checks, or common lookups warrant them. For a composite FK, consider whether query patterns need the same leading columns or separate indexes. PostgreSQL must check references during parent changes even if a child lookup is not common, so a large unindexed child table can make parent updates/deletes expensive.

## Index names and management

Use the convention in [Naming conventions](naming-conventions.md), document each index's query owner and rationale, and remove redundant indexes after query and write-impact review. Don't create duplicate indexes that differ only by an unnecessary suffix or reverse column order unless measured queries justify both. For large production tables, review concurrent index creation and deployment transactions against the exact migration tool/version and operational constraints.

## Prisma limitations and custom SQL

Prisma schema support varies by version and provider. Some PostgreSQL features (for example, certain check constraints, expression/partial indexes, exclusion constraints, or advanced index operator classes) may require hand-written SQL migration changes. Treat the generated schema and actual PostgreSQL catalog as things to verify. Keep custom SQL adjacent to migration history, documented, and covered by schema-drift checks; do not claim an attribute is represented simply because the ORM accepts a similar field.

## Reference

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [PostgreSQL indexes](https://www.postgresql.org/docs/current/indexes.html)
- [PostgreSQL multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html)
- [PostgreSQL partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html)
- [Prisma ORM v7 unsupported database features](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/unsupported-database-features)
