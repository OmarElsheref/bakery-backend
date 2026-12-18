# Product and Customization ERD

> **Status: Proposed conceptual relations.** Each diagram is documentation only. `||` means exactly one, `o|` zero-or-one, and `o{` zero-or-many.

## Product, categories, media, tags, allergens, and lifecycle

```mermaid
erDiagram
    CATEGORY o|--o{ CATEGORY : parent_of
    PRODUCT ||--o{ PRODUCT_CATEGORY : categorized_by
    CATEGORY ||--o{ PRODUCT_CATEGORY : contains
    PRODUCT ||--o{ PRODUCT_MEDIA : has_media
    FILE ||--o{ PRODUCT_MEDIA : file_identity
    FILE_VERSION ||--o{ PRODUCT_MEDIA : exact_version
    PRODUCT_VARIANT o|--o{ PRODUCT_MEDIA : variant_media
    PRODUCT ||--o{ PRODUCT_VARIANT : sells_as
    PRODUCT ||--o{ PRODUCT_TAG : tagged
    TAG ||--o{ PRODUCT_TAG : applies
    PRODUCT ||--o{ PRODUCT_CONFIGURATION_VERSION : revisions
    PRODUCT ||--o{ PRODUCT_STATUS_HISTORY : lifecycle_events
    USER o|--o{ PRODUCT_STATUS_HISTORY : actor
```

The `ProductVariant o|` media relationship means media can be product-wide (no variant ID) or variant-specific; the owning Product is mandatory in either case. ProductCategory and ProductTag are explicit many-to-many junctions. Product lifecycle is current on Product and append-only in ProductStatusHistory.

## Versioned customization, variants, prices, and bundle composition

```mermaid
erDiagram
    PRODUCT ||--o{ PRODUCT_CONFIGURATION_VERSION : configures
    OPTION_GROUP ||--o{ OPTION_VALUE : defines
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_OPTION_GROUP : exposes
    OPTION_GROUP ||--o{ PRODUCT_OPTION_GROUP : reused_by
    PRODUCT_OPTION_GROUP ||--o{ PRODUCT_OPTION_VALUE : offers
    OPTION_VALUE ||--o{ PRODUCT_OPTION_VALUE : mapped_as
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_OPTION_RULE : constrains
    PRODUCT_OPTION_GROUP o|--o{ PRODUCT_OPTION_RULE : source_or_target
    PRODUCT_OPTION_VALUE o|--o{ PRODUCT_OPTION_RULE : source_or_target
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_CUSTOM_FIELD : prompts
    PRODUCT ||--o{ PRODUCT_VARIANT : sells_as
    PRODUCT_VARIANT ||--o{ PRODUCT_VARIANT_VALUE : defined_by
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_VARIANT_VALUE : scopes
    PRODUCT_OPTION_VALUE ||--o{ PRODUCT_VARIANT_VALUE : selected_value
    PRODUCT_VARIANT ||--o{ PRODUCT_PRICE_HISTORY : priced_by
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_PRICE_HISTORY : price_revision
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_BUNDLE_COMPONENT : contains
    PRODUCT ||--o{ PRODUCT_BUNDLE_COMPONENT : bundle_or_component
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_BUNDLE_COMPONENT : pins_component_revision
    PRODUCT_VARIANT o|--o{ PRODUCT_BUNDLE_COMPONENT : component_variant
```

ProductOptionRule selectors are optional group/value references with one or more selector required by the rule type; this ERD abstracts those alternative nullable FKs. ProductBundleComponent references one bundle Product revision and one component Product, optionally a component variant. The version, bundle/component Product, and variant are composite ownership constrained, even though the visual relationship is simplified.

## Scoped allergen review

```mermaid
erDiagram
    ALLERGEN ||--o{ PRODUCT_ALLERGEN : assessed
    PRODUCT ||--o{ PRODUCT_ALLERGEN : product_scope
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_ALLERGEN : reviewed_in
    PRODUCT_VARIANT o|--o{ PRODUCT_ALLERGEN : variant_scope
    PRODUCT_OPTION_VALUE o|--o{ PRODUCT_ALLERGEN : option_scope
    USER o|--o{ PRODUCT_ALLERGEN : reviewer
```

Each ProductAllergen row has exactly one scope target: Product, ProductVariant, or ProductOptionValue. Its composite FKs enforce all targets belong to `product_id` and `configuration_version_id`; optional edges in the ERD do not permit arbitrary cross-product references.

## Branch offer and external domain dependencies

```mermaid
erDiagram
    BRANCH ||--o{ BRANCH_PRODUCT : catalogs
    PRODUCT ||--o{ BRANCH_PRODUCT : offered_at
    BRANCH_PRODUCT ||--o{ BRANCH_PRODUCT_VARIANT : restricts
    PRODUCT_VARIANT ||--o{ BRANCH_PRODUCT_VARIANT : variant_offer
    USER o|--o{ PRODUCT : created_or_updated_by
```

`BRANCH` is the actual proposed Organization entity from Phase 4.3; Identity `USER` is from Phase 4.2. These are cross-domain FKs, not ownership changes. Sales/Cart/Orders, Inventory, Recipes, Production, Fulfillment, Content, Reviews, Promotions, and Audit consume narrow contracts or snapshots; they do not write Catalog-owned tables. The model has no stock, recipe, order, cart, delivery, promotion, or payment entities.

Catalog administration is authorized through the Phase 4.2 Identity model (including `UserRoleAssignment` scope and the proposed permission checks); no employee title, job position, branch assignment, or reporting-manager relation grants Catalog write permission by itself. The ERD shows `USER` for actor attribution but does not create a second authorization relation owned by Catalog.

## Cardinality summary

- Category is a zero-or-one parent with many children; products and categories are many-to-many via ProductCategory, with at most one active primary category per product.
- Product has many variants, versions, media, status events, and branch offers; every published product must have exactly one active default variant after publication validation.
- One configuration version maps many option groups, values, rules, custom prompts, prices, allergen assessments, variant-value records, and fixed bundle components.
- One Variant can have many historical prices and defining values. A `ProductPriceHistory` row has one variant, one version, and one currency.
- Branch and Product are many-to-many via BranchProduct. A branch offer may have zero-or-many explicit variant rows; absent variant row inherits the product-level offer.
- Tag/Product and Allergen/assessment are many-to-many only through their explicit association entities.

