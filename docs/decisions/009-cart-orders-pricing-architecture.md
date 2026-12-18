# ADR 009: Proposed Cart, Orders, and Pricing Architecture

- **Status:** Proposed for owner review; no policy is approved by this record
- **Date:** 2026-12-15
- **Scope:** Phase 4.8 conceptual, logical and illustrative physical documentation only
- **Supersedes:** None; complements ADR 005 (Catalog), 007 (Inventory) and 008 (Recipes/Production)

## Context

Phase 4.4 assigns Product, ProductVariant, option configuration and catalog price history to Catalog. Phase 4.6 assigns stock, reservations, movement and quality quantities to Inventory. Phase 4.7 assigns recipe versions and execution/capacity to Production. Customer/Branch/Identity/RBAC have proposed owners in Phases 4.2–4.3. Sales, Finance, Fulfillment, Marketing and Custom Creations have proposed database designs in Phases 4.8-4.11, but no executable schema or business modules. PostgreSQL and Prisma remain future targets and their versions are not pinned.

FR-SALES-001 and BR-SALES-001 require authenticated checkout. Other Sales/pricing/financial requirements are mostly proposed or TBD. OQ-SALES-001..003, OQ-CAT-001..003, OQ-INV-001..006, OQ-PROD-001..004, OQ-FIN-001..007, OQ-FUL-001..004, OQ-MKT-001..005 and retention/audit decisions remain open.

## Proposed decisions

1. **Sales ownership:** Sales owns customer Cart, CheckoutSession/Attempt, server PriceQuote, accepted Order/OrderItem snapshots, commercial adjustments, order status history, revisions, cancellation and return workflows. Catalog owns product and price inputs; Sales does not duplicate current product price.
2. **Authenticated ownership:** cart/quote/session/order/document/return access is customer-owned and checked on every request. Staff actions require existing dynamic RBAC plus branch scope. UUID and public order number are not authorization secrets.
3. **Server-authoritative pricing:** Sales recomputes exact quote from versioned Catalog inputs, applies validated domain results from Marketing/Fulfillment/Finance owners, snapshots each amount/basis/version, and ignores client prices. Currency, option basis, discounts, tax and rounding remain subject to their OQs.
4. **Immutable commercial history:** accepted order line, options, address, components and branch are snapshotted. `OrderItemSnapshot` is consolidated into `OrderItem`; amendments append revisions, cancellation/returns append child facts, and catalog/address changes never rewrite history.
5. **Separate state dimensions:** commercial order status is separate from Finance payment/refund, Inventory allocation, Production execution, Fulfillment and cancellation/return status. Finance owns payment/refund ledger; callback alone cannot change unrelated order state.
6. **No cart reservation:** cart and quote are not inventory/capacity promises. Inventory owns reservation and movement; Production owns capacity. Reservation timing, TTL, confirmation and late payment recovery remain open.
7. **Idempotent checkout:** durable actor/operation/key scope with canonical request fingerprint; unique checkout conversion prevents duplicate Order. Same key/same input replays safe result; same key/different input conflicts.
8. **Atomic publication intent:** add one `DomainEventOutbox` candidate so Sales state transition and event intent commit together. No broker or event infra is introduced. Multi-owner workflows use owner contracts, idempotent compensation and reconciliation.
9. **Entity proposal:** 30 proposed Sales/checkout entities: 28 retained candidates after consolidating the one-to-one order item snapshot and choosing a view for OrderFinancialSummary, plus justified `OrderRevisionItem` and Sales outbox; the count includes centralized cross-domain `IdempotencyKey`. CartAdjustment is conditional on a business workflow.
10. **Exact money and typed references:** use `numeric` and explicit currency after Finance selects scale; use typed FK targets for existing owners when deployable. No generic polymorphic reference or duplicate inventory/payment/production/fulfillment ledger.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Trust client line prices/totals | Tampering and stale totals; conflicts with BR-PRC-001 |
| Store cart/order in Catalog or Customer | Blurs owner boundaries and historical commerce |
| Reserve stock when cart changes | Abandoned carts could strand stock; OQ-INV-001/002 unresolved |
| One status enum for payment/production/fulfillment/cancel | Cross-domain callbacks could make invalid transitions; owners differ |
| Recalculate accepted order from current Catalog | Changes historical contract after edits |
| Duplicate stock movements or payment/refund records in Sales | Conflicting ledgers and authority |
| One JSONB payload for item/order history | Cannot robustly constrain/report core IDs, quantities and amounts |
| Generic `source_type/source_id` for all modules | Database cannot enforce typed referential integrity |
| One-to-one `OrderItemSnapshot` table | Duplicates immutable line facts; consolidated into OrderItem |
| Publish events before transaction commit | Consumers may act on rolled-back facts; outbox is proposed |

## Consequences

Benefits include a clear commercial authority, reproducible price basis, immutable customer-facing history, explicit branch/customer authorization, replay-safe checkout and defined integration contracts. Costs include 30 proposed entities, versioned quote and snapshot storage, detailed transaction/recovery coordination, privacy exposure of address/customization evidence, and PostgreSQL-specific constraints beyond portable Prisma annotations.

## Required owner review and gates

Resolve or explicitly bound all 4.8-affecting Sales/Catalog/Inventory/Production/Finance/Fulfillment/Marketing/Custom/Audit/Retention OQs. Select supported currency, precision, tax/rounding, quote freshness, reservation and capacity timing, order transitions/partial fulfillment, edit/cancel/return/refund terms, branch pricing, and retention. Review active-cart uniqueness and partial indexes. Pin PostgreSQL and Prisma versions, UUID generation, migration strategy and same-database transaction model. Then validate composite FKs, partial/check constraints, concurrency and recovery with executable schemas/tests in their authorized later phases.

## Scope boundary

This ADR adds no module/API/controller/service/repository/pricing engine/coupon engine, payment provider or ledger, inventory/production/fulfillment operation, tax calculation, invoice, event infrastructure, reporting endpoint, executable Prisma schema, database, migration, seed, dependency or application behavior. It does not start Phase 4.9.

## Related records

- [Phase 4.8 design](../database/cart-orders-pricing/README.md)
- [Phase 4.7 Production](../database/recipes-production/README.md)
- [Phase 4.6 Inventory](../database/ingredients-inventory/README.md)
- [Phase 4.4 Catalog](../database/products-customization/README.md)
- [Database readiness](../database/database-design-readiness.md)
