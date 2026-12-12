# Proposed Database Naming Conventions

> **Status: PROPOSED — owner review required.** Names shown below are fictional and illustrative only.

## Naming layers

Use one convention per layer so generated client APIs remain idiomatic while the physical PostgreSQL schema is easy to inspect and query:

| Object | Proposed style | Example |
| --- | --- | --- |
| PostgreSQL table | plural `snake_case` noun | `customer_addresses` |
| PostgreSQL column | `snake_case` | `customer_id`, `created_at` |
| Prisma model | singular `PascalCase` | `CustomerAddress` |
| Prisma field | `camelCase` | `customerId`, `createdAt` |
| Enum type and values | type `PascalCase`; values stable `UPPER_SNAKE_CASE` or domain-approved names | `OrderStatus`, `READY_FOR_PICKUP` |
| Primary key | `id` | `id` |
| Foreign key | referenced singular entity plus `_id` | `customer_id` |
| Unique constraint | `uq_<table>_<columns>` | `uq_customer_addresses_customer_id_label` |
| Check constraint | `ck_<table>_<purpose>` | `ck_stock_balances_nonnegative` |
| Foreign-key constraint | `fk_<table>_<column>__<referenced_table>` | `fk_orders_customer_id__customers` |
| Index | `ix_<table>_<columns>`; unique indexes/constraints named `uq_...` | `ix_orders_branch_id_created_at` |
| Join model | explicit domain name or plural pair name | `EmployeeBranchAssignment` / `employee_branch_assignments` |

Constraint and index names are descriptive, stable, and below PostgreSQL's 63-byte identifier limit. If a long name must be shortened, retain a documented abbreviation rather than relying on silent server truncation. A project may later choose PostgreSQL's default-generated names instead; use that consistently if accepted.

## Prisma mappings

Prisma's model and field names need not match physical table and column names. `@@map` maps a model to a table; `@map` maps a field to a column. This permits the database's snake_case names and the client's PascalCase/camelCase API to coexist. Every mapping should have a simple and predictable correspondence; do not use mappings to hide ambiguous domain naming.

The following snippet is **not a complete Prisma schema** and is not executable project configuration:

```prisma
// Illustrative only. Do not copy into prisma/schema.prisma.
model CustomerAddress {
  id         String   @id @db.Uuid
  customerId String   @map("customer_id") @db.Uuid
  createdAt  DateTime @map("created_at") @db.Timestamptz(3)

  @@map("customer_addresses")
}
```

This example deliberately omits relations, defaults, constraints, generator settings, and indexes. UUID generation and timestamp ownership are separate decisions described in [Data types](data-types.md) and [Data lifecycle](data-lifecycle.md).

## Table and field names

- Name tables after the business records they contain. Use plural nouns; avoid generic names such as `data`, `items`, `values`, or `records` when a domain noun exists.
- Avoid SQL reserved words and ambiguous abbreviations. Prefer `order_lines` over `details`, `stock_movements` over `transactions` when the domain is inventory movement.
- Keep column names stable and descriptive. Foreign keys use the target entity name, e.g. `branch_id`; do not encode a tenant dimension.
- Boolean names should read as predicates (`is_active`, `requires_approval`) when that improves clarity. State fields should use domain status names rather than loosely related booleans.
- Include units in a quantity column name only when it prevents ambiguity (`duration_seconds`). For product quantities, pair amount with an explicit unit relation or code as approved by OQ-INV-006.
- Include currency context in monetary records (`currency_code`) when the commercial record stores an amount. The initial currency remains unresolved by OQ-FIN-001.

## Constraints, indexes, and enum names

Name constraints for their database purpose, not for one API or ORM call. Index names describe indexed columns in their order. If a partial index has a predicate, document it alongside its name and migration. Avoid names that encode a mutable status, screen, or implementation detail.

Database enum type/value names become durable compatibility surfaces. Use them only for closed vocabularies with intentional migration procedures. Use lookup or reference tables where values need localized labels, configuration, history, or owner-managed changes. Do not turn proposed workflow states into enums before the state model is accepted.

## Migration file names

Once migration tooling is selected, use its required format with a sortable timestamp or sequence and a concise verb phrase, such as `202701141030_add_customer_address_index`. The example is a naming illustration, not a migration to create. A migration should describe a single coherent schema change; data backfills with operational risk should have separately reviewable, resumable steps. Never rewrite an already-applied production migration to make history look cleaner.

## Naming exceptions

Legacy/vendor-defined names, external protocol fields, and compatibility contracts may keep their required spelling. Map them at the persistence boundary. Document exceptions in the model/data dictionary with their source and avoid spreading the external spelling through domain code.

## References

- [Prisma ORM v7 model names and `@map`/`@@map`](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/models#mapping-model-names-to-tables-or-collections)
- [Prisma ORM v7 database mapping](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/database-mapping)
- [PostgreSQL lexical structure and identifier limits](https://www.postgresql.org/docs/current/sql-syntax-lexical.html)
