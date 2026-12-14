# ADR 007: Proposed Ingredients and Inventory Architecture

- **Status:** Proposed for owner review
- **Date:** 2026-12-14
- **Scope:** Phase 4.6 conceptual/logical/illustrative physical design only
- **Supersedes:** None

## Context

Phase 4.5 left forward references to Ingredient, UnitOfMeasure, StockLocation, InventoryLot and StockMovement. Requirements call for location stock, conversion, immutable movement, lots/expiry, reservation, transfer, waste, reorder and auditable operations. The repository still has no PostgreSQL/Prisma implementation. OQ-INV-001..006, OQ-PROC-002, OQ-PROD-001, Finance and branch/audit/privacy decisions remain open.

## Proposed decision

1. Inventory owns IngredientCategory, Ingredient, UOM/conversion, InventoryItem, Warehouse, StockLocation, InventoryLot, StockBalance, StockMovement, reservations, costing history, transfers, adjustments, counts, waste, reorder rules and alert state.
2. One InventoryItem represents a stockable Ingredient or ProductVariant using explicit subtype FKs and an exactly-one-source constraint. Product/variant catalogue and fulfillment classification stay in Phase 4.4. No stock copy lives on ProductVariant; made-to-order stock appears only when a real production output posts.
3. StockBalance grain is item/location/nullable lot/quality quantity. Quality applies to quantity portions, not whole lots. AVAILABLE quantity is on-hand less reserved; blocked quality buckets are excluded without a second blocked deduction.
4. StockMovement is an immutable operation header plus signed entries. Reservation changes reserved only; transfer/quality movement uses paired entries; physical issues reduce on-hand. Reversal creates a compensating operation.
5. StockBalance is a transactionally maintained projection reconciled to movement entries. Operation registry, unique source keys, unique idempotency, and source FK keep cross-domain posts retry-safe.
6. Reservations have explicit lifecycle and per-lot allocations. FEFO/FIFO is physical pick order and is not financial valuation. Negative stock remains disabled in the proposal.
7. Transfers have dispatch and receipt evidence; transit is controlled and unavailable. Conservation is source/transit/destination/approved loss.
8. Moving weighted average is the initial costing candidate only, subject to Finance approval. Cost snapshots/history are immutable and access-controlled; no accounting journal is defined.
9. Existing Identity/RBAC and Branch own authorization. No tenant ID or parallel role system is added. Future production/sales/finance references remain typed forward contracts.

## Alternatives considered

| Alternative | Reason not selected |
| --- | --- |
| Separate ingredient and finished-product balance tables | Duplicates availability, locking, lot and ledger invariants |
| Put quantity columns on Ingredient/ProductVariant | Cannot accurately represent multiple locations, lots, states and movement history |
| Generic polymorphic source type + ID | Cannot enforce a normal FK to an unknown owner |
| Store one location/quality on InventoryLot | A lot can be split across locations and quality portions |
| Keep mutable balance as sole history | Does not explain who/why or permit reliable reconstruction/reconciliation |
| Reduce on-hand on reservation | Reservation is a commitment, not physical consumption |
| Use scheduled expiry job as allocation gate | Stale jobs could allow expired stock; check at reservation and consumption |
| Use FEFO as valuation method | Physical quality pick and accounting cost are different policies |
| Store one mutable transfer status only | Loses multiple dispatch/receipt facts and custody conservation |

## Consequences

Benefits: one stock ledger; explicit relationships to prior domains; partial quality holds; lot trace; idempotent multi-row postings; branch-specific queries; historical unit/cost snapshots; clear future Production/Sales boundaries.

Costs: several immutable and projection records; row locking and retry design; custom PostgreSQL constraints; owner decisions on stock policy; cross-domain FK migration ordering; reconciliations and separate cost permissions. Prisma compatibility depends on a version not selected.

## Required review gates

Resolve operational, quality, Finance and unit policies; confirm branch/transit ownership; review InventoryItem subtype decision; design Phase 4.7 recipe/production and order/Finance sources; define retention and alert delivery ownership; pin PostgreSQL/Prisma supported GA; verify constraints/locking under concurrency. A proposed design fact does not close an open question.

## Scope boundary

This ADR creates no Nest module behavior, API, DB client, executable schema, migration, seed, production workflow, payment, notification or scheduled job. It does not start Phase 4.7.

## Related records

- [Phase 4.6 design](../database/ingredients-inventory/README.md)
- [ADR 001 single-business architecture](001-single-business-architecture.md)
- [ADR 002 database conventions](002-database-standards.md)
- [ADR 005 product/variant design](005-products-customization-schema.md)
- [ADR 006 procurement design](006-suppliers-procurement-schema.md)
- [Readiness register](../database/database-design-readiness.md)
