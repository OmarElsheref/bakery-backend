# Unified Inventory Items

> **Status: Proposed explicit-subtype design.** One stock identity and ledger serves ingredients and stocked sellable variants.

InventoryItem → inventory_items: id uuid PK; item_code varchar(80) unique; item_type INGREDIENT/PRODUCT_VARIANT; nullable unique ingredient_id FK; nullable unique product_variant_id FK Phase 4.4; base_unit_id FK UnitOfMeasure; tracking_policy LOT_REQUIRED/LOT_OPTIONAL/NOT_LOT_TRACKED; expiry_policy REQUIRED/OPTIONAL/NOT_TRACKED; allow_negative false; status ACTIVE/ARCHIVED; row_version bigint; timestamps; archived_at.

A CHECK couples item_type to exactly one source FK; unique source FKs allow at most one stock item per Ingredient or ProductVariant. Ingredient and InventoryItem share one canonical base unit through a composite FK from ingredient_id plus base_unit_id to Ingredient id plus base_unit_id, preventing divergence. ProductVariant base stock unit is configured on InventoryItem. Lot/expiry policy is stored only here and surfaced through the Ingredient management view; expiration REQUIRED implies lot REQUIRED.

Separate ingredient and finished-product balances duplicate ledger behavior; stock on ProductVariant fails for lot/location granularity; generic source_type/source_id lacks FK integrity. Explicit sources prevent incompatible/multiple types. Only physically stocked variants get an InventoryItem. Made-to-order variants do not create phantom stock. The Phase 4.7 proposal keeps semi-finished outputs on a concrete stockable ProductVariant; any internal non-catalog subtype requires a reviewed Inventory design change (PPD-001). ProductBundle does not imply stock.

Each Ingredient/ProductVariant has zero or one InventoryItem; Product has many variants. Availability is derived, never copied to Product. FKs RESTRICT. Archive only after zero balance, reservation, transit, count and reorder rule. Trace: FR-INV-001/002, FR-PROD-004, BR-ORG-002; OQ-PROD-001, OQ-INV-006.
