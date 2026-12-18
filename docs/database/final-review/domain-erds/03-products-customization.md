# Products and Customization ? final review ERD partition

This partition consolidates the Mermaid diagrams from the existing Phase 4.4 source document. The phase source remains the detailed domain reference. The final review's canonical entity and relationship registries index the whole design. Cross-domain edges are owner references and coordination contracts; they do not grant shared write access.

Source: [phase README](../../products-customization/README.md) and [phase ERD](../../products-customization/products-customization-erd.md). Update the source and this review partition together after an accepted change.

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

```mermaid
erDiagram
    ALLERGEN ||--o{ PRODUCT_ALLERGEN : assessed
    PRODUCT ||--o{ PRODUCT_ALLERGEN : product_scope
    PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCT_ALLERGEN : reviewed_in
    PRODUCT_VARIANT o|--o{ PRODUCT_ALLERGEN : variant_scope
    PRODUCT_OPTION_VALUE o|--o{ PRODUCT_ALLERGEN : option_scope
    USER o|--o{ PRODUCT_ALLERGEN : reviewer
```

```mermaid
erDiagram
    BRANCH ||--o{ BRANCH_PRODUCT : catalogs
    PRODUCT ||--o{ BRANCH_PRODUCT : offered_at
    BRANCH_PRODUCT ||--o{ BRANCH_PRODUCT_VARIANT : restricts
    PRODUCT_VARIANT ||--o{ BRANCH_PRODUCT_VARIANT : variant_offer
    USER o|--o{ PRODUCT : created_or_updated_by
```
