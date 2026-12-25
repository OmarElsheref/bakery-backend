# Proposed Relationship Conventions

> **Status: PROPOSED — owner review required.** These patterns guide a future conceptual model; they are not an ERD or approved entity inventory.

**Phase 5.6.1 foundation exception:** All foreign keys among the eight approved foundation models use `ON DELETE RESTRICT` and `ON UPDATE RESTRICT`, with immutable IDs and preserved history (FS-016). That does not approve unrelated cross-domain edges or personal-data retention periods. See the [foundation relationship registry](final-review/foundation-schema-final-specification.md#5-relationship-registry-and-erd).

## Cardinality patterns

| Relationship | Proposed representation | Key point |
| --- | --- | --- |
| One-to-many | Non-null foreign key on the many/child side when every child must have a parent | Add an index where child lookup/delete/update patterns need it; PostgreSQL does not automatically index every referencing FK column. |
| Optional one-to-many | Nullable FK on the child with an explicit nullable meaning | Avoid using null to encode several distinct states. |
| One-to-one | FK on the dependent side plus a unique constraint | A relation annotation alone is not enough to enforce uniqueness. |
| Many-to-many without domain facts | A join table with FKs and a unique pair | Prefer an explicit model for this project unless there is a clear reason that the relation has no lifecycle or metadata. |
| Many-to-many with attributes | Named association model with its own identifier or composite key, fields, and lifecycle | Examples could include employee-to-branch assignment, price scope, or coupon redemption, but open questions control their actual rules. |

An association record becomes a first-class domain fact when it has effective dates, status, permissions, approval, quantity, audit, source, or history. Do not hide such facts in an implicit ORM relation or JSON array.

## Foreign keys and delete/update actions

Every relationship should specify whether the reference is required, what happens when the parent changes/deletes, and whether historical rows must continue to identify the original parent. Use database foreign keys for durable references; ORM navigation fields are not a substitute.

- Prefer `RESTRICT`/`NO ACTION` for durable commercial, stock, payment, and audit history so a parent cannot be removed while facts depend on it.
- Use `SET NULL` only if the relationship is truly optional and the historical fact remains meaningful without the current linked record. Consider retaining a safe snapshot of the relevant label/value where historical rendering requires it.
- Use `CASCADE` only for dependent rows that have no independent meaning and are safe to delete with their owner (for example, a disposable draft-owned link). Document the complete cascade path and test it.
- Avoid broad cascades across business aggregates. A customer deletion must not silently erase paid orders, payments, stock movements, or audit evidence.
- Primary keys should normally be immutable. If a natural key changes, update the descriptive attribute while preserving the surrogate identifier. `ON UPDATE CASCADE` should not be needed for routine edits.

Prisma relation defaults and syntax are version-dependent. State the intended referential action explicitly in a future schema after compatibility is confirmed; inspect generated migrations and resulting PostgreSQL constraints rather than relying on ORM defaults.

## Branch and business scope

The system represents one business with multiple branches. A branch FK may scope branch-owned inventory, availability, employee assignment, fulfillment, or operational records when requirements support it. A branch reference is not a tenant identifier and does not imply independent business/customer/catalog ownership.

For each proposed record, ask whether it is business-wide, branch-specific, or captured as an order-time snapshot. Do not add `tenant_id`, `organization_id` as a pseudo-tenant, tenant middleware, or tenant filters. The open questions OQ-ORG-001 through OQ-ORG-004 determine several branch ownership and authorization relationships.

## Customer ownership and authorization

Customer-owned records should have an explicit ownership relationship and be authorized in application use cases using the authenticated subject. A foreign key proves that a customer exists; it does not prove that the current caller owns the record. Staff branch scope and business permissions also need application-level authorization, supported by explicit branch relationships where approved.

## Snapshots, histories, and ledgers

When an order or payment depends on mutable catalog, price, tax, delivery, or address data, preserve an approved snapshot/version so later edits do not rewrite what was offered or accepted. A snapshot is not a substitute for its source relation where the source history is required. OQ-FIN-001/002, OQ-ORG-002, OQ-SALES-001..003, and OQ-FUL-002 shape these records.

For stock, money, loyalty, and audit, prefer append-oriented facts and explicit reversal/correction events over overwriting a balance/history row when the business requires traceability. Derived balances may be cached, but they must reconcile to the authoritative ledger and be updated atomically. The exact ledger and correction policies remain subject to OQ-INV-003..005, OQ-MKT-002/003, OQ-AUD-001/002, and finance decisions.

| Historical concept | Proposed relationship convention | Decision boundary |
| --- | --- | --- |
| Finalized financial facts | Preserve the accepted amount, currency, and relevant order/quote/payment context. Correct with linked reversals/adjustments and audit facts instead of silently replacing a settled value. | Currency, taxes, invoices, capture, cash reconciliation, cancellations, and refunds remain open under OQ-FIN-001..007. |
| Historical price snapshot | Keep the price/option/discount and other terms actually used for a quote or order so later catalog edits do not rewrite history. Link to source product/rule versions where that history exists. | Price ownership, option pricing, coupon stacking, and tax/rounding remain subject to OQ-ORG-002, OQ-CAT-001/002, OQ-SALES-001..003, OQ-MKT-001, and OQ-FIN-002. |
| Recipe versions | Proposed Phase 4.7 pins immutable RecipeVersion references on approved order items and production batches; changes create a new version, preserving units/yield/approval context. | OQ-PROD-001..004 and OQ-INV-005/006 remain open; see [Phase 4.7](recipes-production/README.md). |
| Inventory movement ledger | Record receipts, reservations, releases, consumption, transfers, waste, and adjustments as explicit movement facts; a displayed balance is derived or a reconciled cache, not the only history. | Movement types, expiry, negative stock, reservations, costing, units, and approvals remain open under OQ-INV-001..006 and OQ-PROC-002. |
| Loyalty transaction ledger | Represent earning, redemption, expiry, reversal, and manual adjustment as distinct traceable entries; derive or reconcile a displayed balance from those entries. | Point value, timing, expiry, tiers, adjustment authority, and idempotency remain open under OQ-MKT-002/003/005. |
| Audit records | Keep business audit facts separate from request logs; make normal operation append-only and restrict correction/deletion to a reviewed retention process. Link actor, action, target, reason, and correlation where approved. | Required fields, review controls, legal holds, immutability, and retention remain open under OQ-AUD-001/002 and OQ-DATA-001. |
| Status transition history | Where a status change has business, approval, or customer-visible meaning, retain a transition fact with from/to state, actor/system, time, and reason/correlation where required. A current status may be a query-friendly projection. | The allowed states and transition rules must come from each domain workflow; this convention does not define them. |

Normalize around one authoritative owner for each business fact. Duplicate or denormalize only for a measured read/reporting need or immutable historical snapshot, and document freshness/reconciliation rules for any derived copy. A snapshot is intentional historical evidence; an unexplained duplicate mutable value is a source-of-truth conflict.

## Referential integrity across service boundaries

Within one PostgreSQL database and modular monolith, ordinary domain relationships can use actual foreign keys even when modules own different tables. Cross-module writes should still go through the owning module's application contract. If a future external service owns data, document the consistency mechanism and accept that a local FK cannot enforce a remote relation; do not simulate it with unvalidated IDs.

## Illustrative-only Prisma shape

This fragment is incomplete and not executable project schema:

```prisma
// Illustrative only. Relationship shape awaits domain decisions.
model CustomerAddress {
  id         String @id @db.Uuid
  customerId String @map("customer_id") @db.Uuid
  customer   Customer @relation(fields: [customerId], references: [id], onDelete: Restrict)

  @@index([customerId], map: "ix_customer_addresses_customer_id")
  @@map("customer_addresses")
}
```

The referenced `Customer` model, identifier generation, exact index, delete behavior, and Prisma syntax support must be checked against the selected version and approved domain policy before implementation.

## References

- [PostgreSQL foreign-key constraints](https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-FK)
- [Prisma ORM v7 relations](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations)
- [Prisma ORM v7 referential actions](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/relations/referential-actions)
