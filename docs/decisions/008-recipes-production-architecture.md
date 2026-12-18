# ADR 008: Proposed Recipes and Production Architecture

- **Status:** Proposed for owner review; no policy is approved by this record
- **Date:** 2026-12-14
- **Scope:** Phase 4.7 conceptual, logical and illustrative physical documentation only
- **Supersedes:** None

## Context

The source register proposes recipe/version, consumption/output, cost and fulfillment behavior, but OQ-PROD-001..004 remain open. Phase 4.4 owns Product/ProductVariant/configuration; Phase 4.6 owns Ingredient, InventoryItem, units, stock/reservations/lots/movements/waste/cost history; Phase 4.3 owns branch and employee assignments; Phase 4.2 owns User/RBAC. Sales, Finance and Custom Creations have proposed logical designs in Phases 4.8, 4.9 and 4.11; employee shift/quality policy remains unresolved. There is no executable Prisma schema or database.

## Proposed design decisions

1. Production owns Recipe, immutable released RecipeVersion content, BOM, production orders/items, batches, steps, schedules/resources, actual work, quality evidence, rework links and manufacturing cost facts.
2. Recipes, batch inputs and outputs reference InventoryItem. Catalog product identity is reached through InventoryItem -> ProductVariant; ingredient metadata through its Inventory subtype. Production does not duplicate SKU, Ingredient, InventoryLot or stock balance.
3. Approved order items and every batch pin the exact RecipeVersion and production-relevant accepted configuration snapshot. Released content is immutable; corrections use a new version and append-only lifecycle event. Approval and release are separate actions.
4. BOM recursion is planning-only. Actual production consumes the physically issued InventoryItem; it never consumes both semi-finished stock and the child recipe's materials. Serialized recursive validation prevents cycles.
5. Inventory owns reservation and every physical movement. Production actual input/output rows link unique Inventory MovementEntry and operation references. Partial issue, return, output, quality reclassification and recovery are idempotent; no production code mutates StockBalance.
6. Production order approval, schedule, materials, execution and quality are separate status dimensions. One order item can split into batches; one batch can have multiple outputs/lots.
7. Scheduling uses immutable schedule revisions, typed resource allocations, branch timezone context and explicit capacity rules. Exclusive resources may use range exclusion; shared capacity needs serialized aggregate enforcement. No automatic optimizer/promise engine is implied.
8. Quality template versions/results and production disposition are separate from Inventory quality state. Only Inventory's authorized operation can make output available. Food-safety limits are not invented.
9. Estimate, actual cost entry, allocation summary and Inventory valuation are separate. Material costs snapshot Inventory evidence; Finance approves costing, currency, WIP, loss and co-product policies. No GL is defined.

## Alternatives considered

| Alternative | Why not selected |
| --- | --- |
| Put recipe arrays/quantities on Product | Product is Catalog-owned; no versioned composition or batch history |
| Let each batch read the current recipe | Historical results would change after edits |
| Duplicate InventoryItem/lot/balance inside Production | Creates conflicting stock and trace sources |
| Expand BOM during actual semi-finished consumption | Double-consumes child ingredients when physical intermediate stock was issued |
| One production status enum for all work | Allows conflicting approval, schedule, materials and quality states |
| One mutable schedule row | Loses reschedule evidence and can hide conflicting allocations |
| Production quality status directly sets available stock | Bypasses Inventory's quantity-level quality and movement ledger |
| Use one cost table as both estimate, actual and valuation | Mixes basis/timing and risks duplicate recognition or historical rewrite |
| Generic source_type/source_id across modules | Cannot enforce typed ownership FKs |

## Consequences

Benefits: stable version history, clear recipe/catalog/inventory ownership, lot-level genealogy, idempotent postings, partial batch/output support, scoped resource planning and explainable cost snapshots.

Costs: 47 proposed entities and multiple append-only/projection models; graph validation and transaction coordination; cross-domain FK migration order; fine-grained authorization; unresolved capacity, quality, UOM and accounting policy; selected PostgreSQL constraints may need custom SQL.

## Required review gates

Resolve or explicitly bound OQ-PROD-001..004, OQ-INV-001..006 and relevant Catalog/Sales/Custom Creations/Finance/Fulfillment/Organization/Audit questions. Confirm semi-finished InventoryItem policy; define the quality/allergen authority and employee availability source; pin supported PostgreSQL/Prisma versions; approve precision, currency, rounding, retention and branch-local scheduling semantics. Then review typed forward FK targets and the same-database transaction/outbox boundary.

## Scope boundary

This ADR adds no runtime module/API, executable schema, migration, database, seed, test, cost engine, MRP engine, scheduling optimizer, quality API, payroll, accounting or customer-order feature. It does not start Phase 4.8.

## Related records

- [Phase 4.7 design](../database/recipes-production/README.md)
- [Phase 4.6 inventory design](../database/ingredients-inventory/README.md)
- [ADR 005 Catalog](005-products-customization-schema.md)
- [ADR 007 Inventory](007-ingredients-inventory-architecture.md)
- [Readiness register](../database/database-design-readiness.md)
