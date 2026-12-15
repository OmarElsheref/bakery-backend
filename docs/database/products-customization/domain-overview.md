# Product Catalog and Customization Domain Overview

> **Status: Proposed.** Requirements retain their existing APPROVED, DESIGN_DERIVED, PROPOSED, or TBD class. A recommendation here does not close an OQ.

## Existing project assessment

- The project has a NestJS/TypeScript modular-monolith foundation, bilingual API conventions, validation/security/request tracking, and Vitest. No catalog modules, persistence adapter, PostgreSQL connection, Prisma schema, or migrations exist.
- Phase 4.1 database conventions are present. Phase 4.2 proposes the `User`/`UserRoleAssignment` identity model. Phase 4.3 proposes `Branch`, employees, and operational branch assignments. All three phases are design documents, not database implementation.
- The business-approved topology is one business with multiple branches. Do not add tenant identifiers.
- Repository search found no standalone Phase 3.2 decision document. `business-requirements.md` contains DEC-001..010; the screen, rules, workflows and OQ registers contain the product-specific source material. No missing Phase 3.2 decision is represented as approved here.

## Ownership boundaries

| Domain | Owns | Not owned here |
| --- | --- | --- |
| Catalog | Product/category definitions, option and custom-field configuration, product/variant identifiers, editorial media/tags, published catalog price source, branch offering enablement | Raw/finished inventory, ingredient balances, recipe instructions/cost, production slots/capacity, reservations, orders, promotions/tax/payment/delivery fees |
| Inventory | Stock balances, lots, locations, movements, reservations, transfers, adjustments and waste | Product definition and sellable option display |
| Recipes | Ingredient composition and recipe revision | Current product sell price and inventory quantity |
| Production | Production work, actual input/output/yield, scheduling and capacity | Direct catalog or stock mutation outside owning contracts |
| Sales/Cart/Orders | Current selected branch, quantity/selection payload, quote orchestration, accepted price/option/product/order snapshots, cart freshness ([Phase 4.8 proposal](../cart-orders-pricing/README.md)) | Catalog configuration source, raw stock ledger, taxes/settlement |
| Marketing/Loyalty/Finance | Promotions/coupon/loyalty, tax/payment/accounting rules | Catalog base price or editable option configuration |
| Fulfillment/Organization | Delivery/pickup zones/fees/capacity; Branch and opening hours | Catalog product master or stock truth |
| Reviews/Engagement | Reviews, eligibility, moderation and rating calculations | Review counts/ratings as authoritative Product columns |
| Content Management | Home campaigns/collections and brand content where assigned | Product availability, inventory, sales rank |
| Identity/Audit | User/role grants and cross-domain safe audit review | Catalog write model or media storage provider |

Catalog records may reference the proposed Phase 4.3 Branch via a restrictive FK. Other modules access catalog data through a future contract/read model, not by updating Catalog-owned rows. A quote coordinator uses the published catalog configuration and separately asks Inventory/Production/Fulfillment for operational availability; no one table decides full orderability.

## Entity architecture and exclusions

Twenty-two entities are justified in [the dictionary](entity-dictionary.md). `ProductBundleComponent` is the one justified addition beyond the brief's candidate list because the existing home-screen requirement includes curated gift boxes; it records fixed bundle composition only and does not decide component reservation/consumption or derived bundle price. `ProductAllergen` consolidates product-, variant-, and option-value assessments in one explicitly scoped relation rather than duplicating three association tables.

The schema separates reusable OptionGroup/OptionValue definitions from version-specific ProductOptionGroup/ProductOptionValue mappings. A variant is created only for a durable sellable/stock/recipe identity; a combination of optional add-ons does not create a SKU. Product-specific selection, compatibility, custom fields and price adjustments attach to one configuration revision. Bundle composition also attaches to that revision.

No rating count, sales count, review average, favorite row, stock quantity, recipe cost, order, cart, quote, promotion, tax, delivery fee, media binary, external provider URL, or arbitrary dynamic rule expression is stored here. No independent starting price or Product base-price column duplicates variant price history.

## Configuration, lifecycle, and pricing

Product is a stable catalog identity with a stable product code/slug and editorial fields. ProductConfigurationVersion separates mutable drafts from immutable published configuration. Every active published configuration has an explicit variant set, required option mappings/cardinality, deterministic rule set, typed custom fields, and exactly one price per active sellable variant and currency. A new publish creates a new revision; it never rewrites an order's historical selection or quote. Version publication and price effective windows are coordinated in a transaction.

`ProductVariant` is the SKU and future inventory/recipe reference. All published products have at least one variant. For a simple product, the single default variant carries the price. For size variants, each size may be variant-defining when it changes inventory/recipe; its variant price already includes the size, so the corresponding configuration mapping must have zero adjustment. Product “starting price” is a derived minimum of eligible variant prices, not a stored fact.

Pricing is exact decimal arithmetic. For the proposed first catalog basis: per-unit adjustments multiply by line quantity, per-selection adjustments multiply by selected occurrence count, and per-line adjustments apply once per selected value entry on that line. Per-order charges are omitted from Catalog and belong to Sales. Discounts, coupons, taxes, loyalty, payment charges, and delivery fees are separate domains. The proposed Sales application order is in [Phase 4.8 pricing rules](../cart-orders-pricing/pricing-calculation-rules.md). These bases are examples under unresolved OQ-CAT-001 and BR-PRC-007.

## Product types, fulfillment, and branch availability

Candidate commercial types are SIMPLE, CUSTOMIZABLE, and BUNDLE. These classify how the customer configures/buys the product; they do not define stock/production behavior. Fulfillment mode READY_MADE, MADE_TO_ORDER, or HYBRID belongs to a sellable variant because variants may have different stock/recipe identities. It is a planning hint only: Inventory, Recipes, Production, and OQ-PROD-001 decide actual availability, capacity, and lead time. Bundle variant price is explicit and not automatically the sum of components.

BranchProduct records if Catalog offers a product at a branch, optional catalog availability window, and optional prep-time display override. BranchProductVariant can further disable a variant; absence inherits Product-level branch enablement. Neither stores stock or makes an order automatically orderable. A final check must combine Product publication/current configuration, BranchProduct enablement/window, Phase 4.3 Branch lifecycle/hours, and owning Inventory/Production/Fulfillment/Sales rules. No branch price override is included while OQ-ORG-002 is open; extension path is a future branch price-list entity with explicit precedence and price snapshot.

## Allergen and editorial metadata

Allergen assessments have explicit statuses such as CONTAINS, POSSIBLE_CROSS_CONTACT, UNKNOWN, and VERIFIED_ABSENT, scoped to product, variant, or one configured option value and tied to configuration version. No row means not assessed, never “free of allergens.” Selected option/variant assessments require conservative aggregation; the proposed [Phase 4.7 recipe/substitution design](../recipes-production/recipe-substitutions-schema.md) does not define ingredient allergen composition or certify safety. Tags are editorial labels; a tag like “Eggless” or “Best Seller” cannot prove safety or sales ranking. Computed sales badges belong to a reviewed Sales/Analytics projection.

## Requirement status and blockers

FR-CAT-001..005/009 are screen-derived; FR-CAT-006/007 remain PROPOSED and FR-CAT-008 remains TBD. DEC-002/004/005/008/009/010 are existing approved decisions and are preserved. OQ-CAT-001..003, OQ-ORG-002, OQ-SALES-001/002, and OQ-PROD-001 remain OPEN. The proposed Sales quote/snapshot treatment is documented in [Phase 4.8 traceability](../cart-orders-pricing/requirements-traceability.md). Full Catalog mapping appears in [traceability](requirements-traceability.md) and [open decisions](open-decisions.md).
