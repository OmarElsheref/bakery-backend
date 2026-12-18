# Consolidated proposed Prisma model design

**Status: logical proposal only.** This document consolidates model naming and ownership conventions for a future Prisma schema. It is not a validated Prisma schema and must not be copied into prisma/schema.prisma.

## Canonical model inventory

The [entity registry](database-entity-registry.md) is the authoritative list of 327 proposed model names, mapped table names, owners, and implementation phases. The [canonical data dictionary](canonical-data-dictionary.md) links each model to the best field-level definition available in its Phase 4 source. The source dictionaries vary in detail; missing types, nullability, defaults, precision, or relations remain explicitly unresolved rather than inferred.

Model groups follow the ten domain partitions in [domain ERDs](domain-erds/README.md): Identity and Authorization (20); Customers, Employees and Branches (11); Products and Customization (22); Suppliers and Procurement (25); Ingredients and Inventory (31); Recipes and Production (47); Cart, Orders and Pricing (30); Payments, Fulfillment and Cash (42); Marketing, Promotions and Loyalty (42); Content, Engagement and Infrastructure (57).

## Reconciliation rules for a future schema

- Use one Prisma model per retained registry entry and one mapped PostgreSQL table name from that row. Preserve stable domain ownership and avoid cross-domain model aliases.
- Represent many-to-many relationships with the documented junction model, not an implicit Prisma many-to-many relation when the association has scope, lifecycle, audit, ordering, or payload.
- Reuse Identity User, CustomerProfile, EmployeeProfile, Branch, Catalog Product/ProductVariant, Sales Order/OrderItem, Finance PaymentAllocation/Refund, and Inventory reservation/ledger owners through explicit relations or application contracts. Do not duplicate their authoritative records in consumer domains.
- Centralize storage object identity in File and FileVersion. ProductMedia retains product association, role, sort order, and alt text; SupplierDocument, PurchaseOrderAttachment, OrderDocument, and ProofOfDelivery retain their domain-specific meaning while pointing to the shared file version.
- UserConsent remains the legal consent evidence source. NotificationPreference is delivery-channel configuration and must not become a second consent ledger.
- EmployeeBranchAssignment records employment placement; UserRoleAssignment records authorization grants. Neither substitutes for the other.
- Keep security events, business audit, domain status history, financial/inventory/loyalty ledgers, outbox delivery, and job execution as distinct records with separate purposes.
- Preserve confirmed order, accepted quotation, released recipe, provider transaction, and audit snapshots as immutable evidence; mutable catalog/configuration remains with its owning domain.

## Type and mapping conventions to confirm in Phase 5

Use the Phase 4.1 naming and type standards as proposals: UUID primary keys, explicit snake_case table/column mapping, Decimal for exact quantities and money, UTC instants, and local timezone identifiers for branch schedules. Confirm the chosen PostgreSQL and Prisma versions before deciding UUID generation, native enum strategy, Decimal precision, timestamp mapping, partial indexes, check constraints, generated values, or custom migration SQL.

Prefer relational columns for stable, queried business facts. JSON/JSONB is bounded to versioned configuration or provider payloads where the owning source explicitly justifies it; it does not replace relationships, constraints, or traceable fields.

## Relation and lifecycle requirements

For each future relation, implement the source relationship registry's cardinality and optionality, and choose a referential action from the [referential actions matrix](referential-actions-matrix.md). Avoid cascade deletion for financial, inventory, authorization, audit, accepted-quote, and historical snapshot evidence. Use lifecycle/status transitions and retention procedures where records must remain auditable.

Cross-table rules such as branch scope compatibility, last-Super-Admin protection, total allocations not exceeding a payment, or stock balance reconciliation require transaction/application enforcement; a row CHECK cannot prove them. Unique and partial indexes, checks, and custom PostgreSQL SQL must be explicitly reviewed against the pinned Prisma version.

## Deferred validation

No Prisma package or database server was installed or used. There is no executable schema, generated client, migration, or schema validation result. Phase 5 must convert these proposals into domain-owned models incrementally, run Prisma validation against a pinned version, inspect generated SQL, and verify PostgreSQL-specific behavior with integration tests.

