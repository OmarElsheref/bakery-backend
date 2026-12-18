# Products and Customization Database Design — Phase 4.4

> **Status: Proposed design for review.** Conceptual/logical schema and illustrative physical details only. Nothing here creates an API, executable schema, migration, product record, or approved pricing/availability policy.

## Scope and dependencies

This set models the shared catalog: categories, products, sellable variants, media metadata, editorial tags, allergen assessments, versioned option/customization configuration, price history, branch-level catalog enablement, and product lifecycle. It follows [Phase 4.1 standards](../README.md), reuses the proposed `Branch` from [Phase 4.3](../customers-employees-branches/README.md), and preserves the single-business/multiple-branch topology. PostgreSQL and Prisma remain unconfigured.

The design contains **22 proposed entities**: Category, Product, ProductCategory, ProductMedia, Tag, ProductTag, Allergen, ProductAllergen, OptionGroup, OptionValue, ProductConfigurationVersion, ProductOptionGroup, ProductOptionValue, ProductOptionRule, ProductVariant, ProductVariantValue, ProductBundleComponent, ProductCustomField, ProductPriceHistory, BranchProduct, BranchProductVariant, and ProductStatusHistory. Each has an explicit role in the entity dictionary. No tenant key or external search service is introduced.

## Navigation

1. [Domain overview and dependency assessment](domain-overview.md)
2. [Categories and category hierarchy](categories-schema.md)
3. [Product catalog record](products-schema.md)
4. [Product media metadata](product-media-schema.md)
5. [Tags and editorial badges](tags-badges-schema.md)
6. [Allergen assessments](allergens-dietary-schema.md)
7. [Reusable option groups](option-groups-schema.md)
8. [Reusable option values](option-values-schema.md)
9. [Versioned product option configuration](product-option-configuration-schema.md)
10. [Product variants and bundles](product-variants-schema.md)
11. [Typed compatibility rules](option-compatibility-rules.md)
12. [Product-specific custom fields](custom-fields-schema.md)
13. [Add-on pricing basis](add-ons-pricing-schema.md)
14. [Authoritative catalog pricing](pricing-configuration.md)
15. [Price history](price-history-schema.md)
16. [Configuration versioning/publication](configuration-versioning.md)
17. [Branch product/variant availability](branch-product-availability-schema.md)
18. [Product lifecycle](product-lifecycle-schema.md)
19. [Search and indexing](catalog-search-indexing.md)
20. [Reference cake worked examples](reference-cake-example.md)
21. [Entity dictionary](entity-dictionary.md)
22. [ER diagrams](products-customization-erd.md)
23. [Constraints and indexes](constraints-and-indexes.md)
24. [Transaction boundaries](transaction-boundaries.md)
25. [Illustrative Prisma models](proposed-prisma-models.md)
26. [Requirements traceability](requirements-traceability.md)
27. [Open decisions and blockers](open-decisions.md)
28. [ADR 005](../../decisions/005-products-customization-schema.md)

## Deliberate modeling decisions

### Phase 4.7 production integration

The [Recipes and Production design](../recipes-production/README.md) proposes recipe/version selection and approved effects for exact ProductConfigurationVersion/option values. Catalog continues to own Product, ProductVariant, option configuration, price inputs, and ProductAllergen; Production owns recipe content and production snapshots. The catalog proposal does not grant allergen safety from missing assessment data or approve option cardinality/pricing rules. OQ-CAT-001..003, FR-CAT-008, OQ-PROD-001 and Sales snapshot decisions remain open.

- A sellable `ProductVariant` is the stable downstream SKU/inventory identity. Every publishable product has at least one variant; a simple product has one default variant. Optional fillings, inscription, and add-ons do not multiply into variant rows.
- Product prices live in `ProductPriceHistory` at variant scope, never in a duplicated Product `base_price` or computed `starting_price`. Product display starting price is derived from eligible published variants for the requested branch/currency.
- `ProductConfigurationVersion` is the immutable published revision for prices, option mappings, compatibility, custom fields, variant-defining mappings, and bundle composition. Drafts are mutable; published content is not edited in place.
- `ProductAllergen` is one scoped assessment relation that can target a product, variant, or configured option value. No assessment is not evidence of allergen absence. Editorial tags are not dietary/allergen evidence.
- BranchProduct is an administrative catalog-offering switch, not inventory, production capacity, branch opening state, or a complete orderability decision. Product and branch price overrides are not modeled: OQ-ORG-002 remains open and the initial pricing model is centralized.
- Reference cake numbers, EGP, status values, field limits, and pricing bases remain examples/proposals. Phase 3.2 decision documents were not present in the repository; the design uses documented FR/BR/OQ/DEC sources and does not claim undocumented approval.

## Documentation-only and compatibility limits

All SQL/Prisma fragments are illustrations and have not been compiled or run. UUIDv7 is a candidate. ISO currency amount scale/rounding and PostgreSQL/Prisma versions are unpinned. Current Prisma major versions differ in mapping/index syntax; version-specific partial indexes, exclusion constraints, generated search vectors, and composite ownership constraints need verification later. No PostgreSQL extension is assumed installed.

### Phase 4.9 forward reference

Phase 4.9 treats Catalog variant/configuration and price as inputs to the accepted Sales quote, while Fulfillment fee rules contribute a separately versioned quote component. Payment and fulfillment do not own Product or catalog price. Accepted order terms and item configuration stay in Phase 4.8 snapshots. OQ-CAT-001..003, OQ-FIN-001/002, OQ-FUL-002 and OQ-SALES-002 remain open.

### Phase 4.10 forward reference

Marketing promotion conditions and rewards refer to Catalog-owned `Product`, `ProductVariant`, `Category`, and branch-offering facts; they do not define duplicate products, categories, prices, or stock availability. Sales quote snapshots preserve the exact priced line and discount allocation. A product reward must validate/reserve stock through Inventory. Option and targeting semantics remain open under OQ-CAT-001..003 and OQ-MKT-004/005. See [Phase 4.10](../marketing-loyalty/README.md).

### Phase 4.11 forward reference

Content collections and sections, banners, favorites, reviews, and custom quotation lines refer to Catalog Product/ProductVariant/Category and current ProductMedia semantics; Catalog remains authoritative for product names, media purpose, configurations, and price inputs. Proposed central File/FileVersion can normalize storage bytes metadata later, while ProductMedia keeps alt text, media role, order, and product association. Ratings are Engagement-owned projections. OQ-CAT-001..003, OQ-ENG-001, OQ-CUSTOM-003, and OQ-DATA-001 remain open. See [Phase 4.11](../content-notifications-audit/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.