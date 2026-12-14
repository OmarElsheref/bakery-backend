# Recipe Ingredients and BOM Lines

`RecipeIngredient` -> `recipe_ingredients` is one planned material use in one exact RecipeVersion. Candidate fields: UUID PK; version FK; line number; InventoryItem FK; optional RecipeStep; role `RAW_MATERIAL|SEMI_FINISHED|PACKAGING|OTHER`; recipe quantity and UOM; converted base quantity; conversion FK/version/factor snapshot; expected preparation-loss ratio; optional instructions; sequence and timestamps. Unique `(recipe_version_id,line_number)`. Require positive quantity, compatible dimensions, loss ratio `[0,1)`.

Use InventoryItem, not a duplicate Ingredient FK. Preserve authored quantity/unit and approved conversion snapshot; reservation uses exact base quantity. Gross planned input is issued quantity before process loss; expected net usable is `gross * (1 - loss_ratio)`. Scaling/rounding are line/version-bound and exact decimal. OQ-INV-006 keeps precision and conversions open.

Repeated use of the same InventoryItem in distinct steps is allowed; no unique `(version,item)` key. RecipeStepMaterial allocates line quantity to step(s); release validates child sums do not exceed the line amount. Optional `sub_recipe_version_id` is planning-only, pinned to a child version that outputs the same InventoryItem by composite FK. Actual work does not expand child ingredients.

FKs RESTRICT; released rows immutable. Index `(inventory_item_id,recipe_version_id)` and `(recipe_version_id,sequence)`. Trace FR-PROD-001, BR-PROD-001, FR-INV-002; OQ-INV-006.
