# Recipe Outputs

`RecipeOutput` -> `recipe_outputs` allows primary, secondary and by-product outputs. Fields: UUID PK; RecipeVersion FK; line number; InventoryItem FK; role; theoretical quantity/UOM; expected accepted quantity; exact conversion snapshot to InventoryItem base unit; primary flag; allocation weight/basis; optional QualityCheckTemplateVersion FK; sequence. Unique `(version,line_number)`; at least one primary; compatible units and positive target quantity.

The product identity is obtained through InventoryItem -> ProductVariant. No duplicate Product/SKU/stock item is created. A version can produce multiple stockable outputs; cost allocation for co-products/by-products is a separate open policy. Released outputs are immutable.

Actual ProductionBatchOutput carries lot, manufactured/expiry date, location, quantity split and Inventory movement reference. Inventory creates/updates the InventoryLot, quality bucket and ledger; Production never sets availability directly. Shelf-life policy/version is unresolved and no days or food-safety limits are inferred. FKs RESTRICT; index `(inventory_item_id,recipe_version_id)`. Trace FR-PROD-001/002; BR-PROD-001/002; OQ-INV-004/006.
