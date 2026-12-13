# Product-Specific Option Configuration

> **Status: Proposed and version-bound.** OQ-CAT-002 and OQ-CAT-001 remain open; the structure can be reviewed without accepting business policy.

## Relationship model

`ProductOptionGroup` (`product_option_groups`) maps a reusable `OptionGroup` into one `ProductConfigurationVersion`. It holds the product's cardinality, order, availability, and optional bilingual label overrides. `ProductOptionValue` (`product_option_values`) maps reusable values into that mapping and holds per-product price adjustment and basis. Both rows are configuration-version children, so edits to a published product create a new revision rather than altering what a previous quote could have used.

### ProductOptionGroup proposed fields

`id uuid PK`, `configuration_version_id uuid NOT NULL`, `option_group_id uuid NOT NULL`, `min_selections integer NOT NULL DEFAULT 0`, `max_selections integer NULL`, `is_available boolean NOT NULL DEFAULT true`, `variant_defining boolean NOT NULL DEFAULT false`, `display_order integer NOT NULL DEFAULT 0`, bilingual nullable label/description overrides, and UTC create/update timestamps. Unique `(configuration_version_id, option_group_id)` prevents duplicate group mappings. Composite FK to the version/product key and group key is described in [constraints](constraints-and-indexes.md). Checks enforce `min_selections >= 0`, `max_selections IS NULL OR max_selections >= min_selections`, and nonnegative order. `required` is derived from `min_selections > 0`, not stored twice.

### ProductOptionValue proposed fields

`id uuid PK`, `configuration_version_id uuid NOT NULL`, `product_option_group_id uuid NOT NULL`, `option_value_id uuid NOT NULL`, `price_adjustment numeric(19,4) NOT NULL DEFAULT 0` (candidate precision only), `pricing_basis text NOT NULL`, `is_default boolean NOT NULL DEFAULT false`, `is_available boolean NOT NULL DEFAULT true`, optional `min_quantity`/`max_quantity`, optional bilingual display overrides, and UTC timestamps. Unique `(product_option_group_id, option_value_id)` stops duplicate mapping. A composite ownership FK proves the option value belongs to that mapped reusable group. Price basis is constrained to the explicitly proposed supported vocabulary in [add-on pricing](add-ons-pricing-schema.md); scale and rounding remain TBD.

## Defaults and validation

At configuration publication, every default must be available; each group's default selection count must satisfy its min/max; defaults must satisfy compatibility rules; a single-select group cannot have multiple defaults; and a variant-defining selection must uniquely map to a sellable variant. Defaults are configuration, not customer-entered data. If defaults do not meet `min_selections`, the user must choose enough values before quote/checkout. If rules dynamically enable/disable values, the publication validator must prove the default state is reachable and deterministic.

OptionValue membership is by group. The product mapping includes version identity and a composite relationship to ProductOptionGroup, and a product's variant/config mapping is confined to the same product. A value from another group/product/version cannot be submitted and accepted. An option that is unavailable in a future revision remains available in an older immutable revision only for historical interpretation; Sales must still revalidate against current policy before accepting a new order.

## Preparation time and customer data

Per-value production-time adjustments are omitted. OQ-PROD-001 and production capacity/lead-time ownership have no approved formula; Catalog may expose a descriptive product/variant preparation estimate, while Production calculates operational promise. Custom field definitions are covered in [custom fields](custom-fields-schema.md). Customer-entered option selections and inscription text belong to future Cart/Order snapshots and are not stored on these configuration tables.

**Trace:** FR-CAT-004/005/008; BR-PRC-002/003/004/008; WF-004; SCR-009; OQ-CAT-001/002/003, OQ-SALES-001/002, OQ-PROD-001.

