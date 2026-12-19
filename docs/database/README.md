# Database Standards — Phase 4.1

## Status and scope

This directory records proposed database standards plus Phase 5.1 local infrastructure preparation and Phase 5.2 typed configuration validation. PostgreSQL/Prisma packages, Compose definitions, and a typed `database` settings namespace are present, but the application has no database connection, Prisma schema/client generation, migrations, seeds, or business behavior. PostgreSQL 18.7 development-server health and CLI SQL were verified inside Docker; host-port publishing and the test-profile service remain unverified. These documents do not approve the proposed business model or resolve its open questions.

Every convention here is **PROPOSED** until explicitly accepted by the project owner. Existing approved product decisions remain authoritative. Open business questions remain open; a recommendation or example does not resolve them. The project is one business with multiple branches. Do not introduce a tenant ID, tenant isolation, or SaaS tenancy.

## Reading order

1. [Database standards](database-standards.md) — scope, principles, decision statuses, and exceptions.
2. [Naming conventions](naming-conventions.md) — database, Prisma, constraints, indexes, and migration naming.
3. [Data types](data-types.md) — identifiers, numeric precision, money, time, and JSON.
4. [Relationship conventions](relationship-conventions.md) — cardinality, join models, branch scope, history, and deletion actions.
5. [Constraints and indexes](constraints-and-indexes.md) — database invariants and query-driven indexing.
6. [Transactions and concurrency](transaction-and-concurrency.md) — atomic workflows, inventory contention, idempotency, and retries.
7. [Data lifecycle](data-lifecycle.md) — creation, updates, archival, deletion, retention, and backups.
8. [Database security](database-security.md) — roles, secrets, PII, credentials, audit, and payment data.
9. [Database design readiness](database-design-readiness.md) — traceability, open decisions, and gates before detailed ERD/schema decisions.
10. [ADR 002](../decisions/002-database-standards.md) — a proposed record of the standards for owner review.

## Phase 4.2 — Identity and authorization schema design

The [Identity and Authorization Database Design](identity-authorization/README.md) documents the proposed logical and physical design for user identity, credentials, sessions, recovery, MFA, scoped authorization, employee invitations, legal consent, and security events. Its 20 entities and example Prisma shapes are documentation only; all unresolved policy values remain proposed or TBD. See [ADR 003](../decisions/003-identity-authorization-schema.md) for the decision record.

## Phase 4.3 — Customers, employees, and branches

The [Customers, Employees, and Branches Database Design](customers-employees-branches/README.md) extends Phase 4.2 with proposed customer profiles/addresses, employee and employment records, branch membership, branches, local working hours, special hours, and lifecycle history. It contains 11 proposed entities; CustomerPreference and BranchSetting are documented decisions to omit pending requirements. Design status, cross-domain ownership, and unresolved questions are tracked in the [readiness register](database-design-readiness.md). See [ADR 004](../decisions/004-customers-employees-branches-schema.md). No database or application behavior is implemented.

## Phase 4.4 — Products and customization

The [Product and Customization Database Design](products-customization/README.md) proposes 22 entities for categories, products, sellable variants, media metadata, tags, scoped allergen assessment, immutable configuration revisions, customization/options, exact variant price history, branch catalog offering, and product lifecycle. It reuses the Phase 4.3 `Branch` and Phase 4.2 `User`; product configuration is separated from stock, recipes, production capacity, order snapshots, promotions, and payment. `ProductBundleComponent` is justified by the documented curated-gift-box screen. All open catalog/pricing/branch decisions remain open; see [Phase 4.4 readiness and traceability](products-customization/open-decisions.md) and [ADR 005](../decisions/005-products-customization-schema.md). Documentation only; no schema or application behavior is implemented.

## Phase 4.5 — Suppliers and procurement

The [Suppliers and Procurement Database Design](suppliers-procurement/README.md) proposes 25 entities for supplier records/items/prices, purchase-order revisions, versioned approval policies, approval decisions, PO-backed receipt and inspection facts, discrepancies, and returns. `PurchaseOrderRevisionItem`, `PurchaseApprovalPolicyVersion`, and `PurchaseReturnStatusHistory` are justified additions for immutable line terms, frozen authority policy, and return lifecycle history. It references Phase 4.2 User/RBAC and Phase 4.3 Branch; Ingredient, UnitOfMeasure, StockLocation, InventoryLot, StockBalance and StockMovement now have proposed authoritative targets in Phase 4.6. Finance retains invoices, payables, credits/refunds and settlement. OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006 and financial/audit questions remain open. See [Phase 4.5 open decisions](suppliers-procurement/open-decisions.md) and [ADR 006](../decisions/006-suppliers-procurement-schema.md). Documentation only; no database or application behavior is implemented.

## Phase 4.6 — Ingredients and inventory

The [Ingredients and Inventory Database Design](ingredients-inventory/README.md) proposes 31 Inventory-owned entities for material/item identity, shared units and conversion, warehouses/locations, lot and quantity-level quality, balances, immutable operations/movement entries, reservations/allocations, cost history, transfer dispatch/receipts, adjustments, counts/recounts, waste, reorder and alert state. InventoryItem explicitly references Ingredient or ProductVariant; balance grain is location/item/optional-lot/quality; movement history is the source and StockBalance is a transactionally maintained projection. It resolves Phase 4.5 forward refs to Ingredient, UnitOfMeasure, StockLocation, InventoryLot and StockMovement. Production and Sales have proposed Phase 4.7/4.8 designs; Finance/Fulfillment and Notifications/Audit have proposed designs in Phases 4.9/4.11. OQ-INV-001..006, OQ-PROC-002, OQ-PROD-001, finance/quality/branch/audit choices and PostgreSQL/Prisma version are still open. See [traceability](ingredients-inventory/requirements-traceability.md), [open decisions](ingredients-inventory/open-decisions.md), and [ADR 007](../decisions/007-ingredients-inventory-architecture.md). Documentation only; no executable schema or behavior is implemented.

## Phase 4.7 — Recipes and production

The [Recipes and Production Database Design](recipes-production/README.md) proposes 47 Production-owned entities for immutable recipe versions/BOMs, customization resolution, production orders/batches, actual inputs/outputs, scheduling/capacity/resources, quality, waste/rework links, costing and genealogy. Inputs/outputs use Phase 4.6 InventoryItem; physical effects link to Inventory MovementEntry, reservations use Inventory StockReservation, and Inventory alone controls stock/quality state. Catalog, Branch/Employee, RBAC, Sales, Custom Creations and Finance remain their existing owners. OQ-PROD-001..004, OQ-INV-001..006 and related catalog/order/finance/quality decisions remain open. See [traceability](recipes-production/requirements-traceability.md), [open decisions](recipes-production/open-decisions.md), and [ADR 008](../decisions/008-recipes-production-architecture.md). Documentation only; no executable schema or application behavior is implemented.

## Phase 4.8 — Cart, orders, and pricing

The [Cart, Orders, and Pricing Database Design](cart-orders-pricing/README.md) evaluates 30 proposed entities: 28 retained concepts after consolidating `OrderItemSnapshot` into immutable `OrderItem` and making `OrderFinancialSummary` a view, plus `OrderRevisionItem` and transactional Sales `DomainEventOutbox`; the count includes centralized `IdempotencyKey`. It defines authenticated carts, versioned Catalog option selections, server-authoritative immutable price quotes, checkout/idempotency, commercial order/address snapshots, revisions/cancellation/returns and typed Inventory/Production/Finance/Fulfillment/Marketing contracts. It does not duplicate those domains' ledgers or implement integrations. OQ-SALES-001..003, OQ-CAT-001..003, OQ-INV-001..006, OQ-PROD-001..004, OQ-FIN-001..007, OQ-FUL-001..004, OQ-MKT-001..005 and privacy/audit decisions remain open. See [traceability](cart-orders-pricing/requirements-traceability.md), [open decisions](cart-orders-pricing/open-decisions.md), and [ADR 009](../decisions/009-cart-orders-pricing-architecture.md). Documentation only; no executable schema or application behavior is implemented.

## Phase 4.9 — Payments, refunds, fulfillment, and cash management

The [Payments, Refunds, Fulfillment, and Cash Management design](payments-fulfillment/README.md) evaluates all 43 names in the source candidate lists and retains 42 logical entities by consolidating DeliveryAssignmentHistory into append-only DeliveryAssignment rows. It separates obligations, provider attempts, verified immutable transactions, allocations, refunds/disputes, settlements/reconciliation, branch serviceability/slot capacity, delivery/pickup handoff and cash custody. It reuses Phase 4.8 IdempotencyKey and DomainEventOutbox conventions, Phase 4.6 StockReservation, Phase 4.7 ProductionResourceAllocation, and Phase 4.3 Branch/Employee/working-hours records. OQ-FIN-001..007, OQ-FUL-001..004 and related Sales/Inventory/Production/Organization/Privacy/Audit/Operations questions remain open. See [traceability](payments-fulfillment/requirements-traceability.md), [open decisions](payments-fulfillment/open-decisions.md), and ADRs [010](../decisions/010-provider-independent-payments.md)–[013](../decisions/013-fulfillment-capacity-reservations.md). Documentation only: no database, schema, migration, seed, provider integration, or application behavior exists.

## Phase 4.10 — Marketing, promotions, loyalty, referrals, and gift cards

The [Marketing, Promotions, Loyalty, Referrals, and Gift Cards design](marketing-loyalty/README.md) evaluates the 43 candidates and retains 42 concepts by consolidating coupon use into `PromotionRedemption`. It proposes immutable promotion versions, bounded typed rules, coupon reservations, customer segments, an append-only integer-points ledger with lots/allocations, and conditional future stored-value gift-card records. It reuses Phase 4.8 `CartCouponApplication`, `PriceQuoteComponent`, `OrderPriceComponent`, `IdempotencyKey`, and `DomainEventOutbox`; Identity's `UserConsent`; Catalog, Customer, Branch, Inventory, and Finance owner contracts. FR-MKT statuses are unchanged, OQ-MKT-001..005 remain open, and gift cards/referrals/tiers are not approved launch scope. See [traceability](marketing-loyalty/requirements-traceability.md), [open decisions](marketing-loyalty/open-decisions.md), and ADRs [014](../decisions/014-versioned-promotions-and-pricing.md)–[017](../decisions/017-gift-card-stored-value-boundary.md). Documentation only: no runtime module, executable schema, migration, seed, payment integration, or delivery behavior is implemented.

## Phase 4.11 — Content, custom creations, engagement, notifications, support, files, audit, and system infrastructure

The [Phase 4.11 design](content-notifications-audit/README.md) proposes 57 entities after evaluating 60 candidates: it consolidates BannerBranch into BannerPlacement, treats NotificationType as a fixed registry, folds FileAccessEvent into AuditEvent, reuses the Phase 4.8 DomainEventOutbox convention instead of creating OutboxEvent, and adds CustomRequestFeasibilityAssessment to preserve version-specific owner assessments. It reuses Identity UserConsent/RBAC, CustomerProfile/Branch, Catalog Product/ProductMedia, Sales Order/OrderItem/OrderRevision, Finance PaymentAllocation/Refund, Inventory reservations, and Production capacity through typed owner contracts. Existing per-domain file metadata is identified for later reconciliation with proposed File/FileVersion records. Source requirement classifications and all relevant OQs remain unchanged. See [traceability](content-notifications-audit/requirements-traceability.md), [open decisions](content-notifications-audit/open-decisions.md), and proposed ADRs [018–024](../decisions/018-versioned-content-publication.md). Documentation only; no CMS, custom workflow, notification provider, storage service, worker, schema, or migration is implemented.

## Phase 4.12 — Complete database design review

The [Phase 4.12 final review](final-review/README.md) consolidates the existing Phase 4.1-4.11 database proposals. It records 327 distinct model names from current dictionaries, 580 consolidated relationship assertions, ten domain ERD partitions, ownership/source-of-truth decisions, compatibility findings, and an implementation handoff. These are logical candidates and diagram assertions, not approved production tables or validated foreign keys. The outcome is CONDITIONALLY_READY for owner review; source open questions remain open. Phase 5.1 pins local development versions and prepares Compose, while Phase 5.2 adds typed environment configuration. Neither phase opens a connection or creates schema, migrations, seeds, or database operations. Review [ADR 025](../decisions/025-consolidated-database-design-baseline.md), proposed [ADR 026](../decisions/026-local-postgresql-prisma-environment.md), the [Phase 5.1 record](infrastructure/phase-5.1-verification.md), and the [Phase 5.2 record](infrastructure/phase-5.2-verification.md). Phase 5.3 has not started and requires separate authorization.

## Phase 5.1 — PostgreSQL and Prisma environment preparation

The [infrastructure guide](infrastructure/README.md) records the exact dependency versions, local PostgreSQL services, environment variables, commands, security boundaries, troubleshooting, and verification limits. Compose defines a loopback-bound development database and a separate test-profile database with distinct credentials, ports, and named volumes. Compose parsing and internal development-server health/SQL checks passed. Windows denied publishing the development host port; the test-profile service remains unchecked. No app startup dependency or schema work was added.

## Phase 5.2 — Database configuration and environment validation

The [database configuration guide](infrastructure/database-configuration.md) documents the `database` namespace, environment defaults, precedence, and transitional startup policy. [URL and numeric validation](infrastructure/database-validation.md), [pool and timeout semantics](infrastructure/connection-pool.md), and the [SSL policy](infrastructure/database-ssl.md) use the installed `pg` 8.23.1 and Prisma adapter 7.10.1 interfaces. Development and ordinary tests may run without a database URL; production requires `DATABASE_URL` and verified TLS. Explicit database tests must use an isolated `TEST_DATABASE_URL`. No connection, pool, schema, or migration is implemented. See the [Phase 5.2 verification record](infrastructure/phase-5.2-verification.md).

## Current implementation facts

- The application is a NestJS/TypeScript modular-monolith foundation.
- `src/database/` remains a reserved placeholder; `prisma/migrations/` is an empty placeholder. Prisma packages, Compose, and typed database environment configuration are prepared, but no Prisma schema, generated client, application database connection, or database migration is present.
- Phase 4 in the [roadmap](../roadmap/development-roadmap.md) is database design and ERD. Phase 5 is PostgreSQL and Prisma integration.
- Phase 4.9 Payments/Fulfillment is now a proposed documentation design, not runtime behavior; its finance, delivery, cash and retention policies remain owner decisions.
- Phase 4.10 Marketing/Loyalty is now a proposed documentation design, not runtime behavior; stacking, points, consent use, attribution, adjustments, gift-card terms and related financial/legal policies remain owner decisions.
- Phase 4.11 Content/Custom Creations/Engagement/Support is a proposed documentation design, not runtime behavior; quote/deposit policy, review eligibility, consent/channels, file safety/retention, audit access, settings, privacy requests, and recovery remain owner decisions.
- EGP is a proposed initial currency, not a confirmed accounting or tax decision.
- The [single-business ADR](../decisions/001-single-business-architecture.md) explicitly excludes tenant IDs and multi-tenant SaaS design.
- Phase 4.8 Sales remains a proposed database design; no business module, cart/order API, pricing behavior or executable schema is present.

## Standards and their authority

Use these documents as review criteria for future design proposals, not as a statement that the owner approved each technical choice. A later accepted decision should identify its owner, date, scope, alternatives, and affected open-question IDs. If a decision changes a convention, update the standard and ADR together. If a business policy is still open, record a bounded provisional design only when its assumptions and reversal cost are explicit.

## Illustrative example disclaimer

Any fenced `sql` or `prisma` sample is intentionally incomplete, uses fictional names, and may omit required project-wide settings. It must not be copied into `prisma/schema.prisma`, a migration, or a live database. Prisma syntax and capabilities vary by major version. The roadmap must select and pin the version before executable examples or migrations are created. In particular, PostgreSQL's built-in `uuidv7()` requires PostgreSQL 18 or later; client-generated UUIDv7 has different compatibility and operational implications.
