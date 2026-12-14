# Multi-Level Bill of Materials

RecipeIngredient may reference a semi-finished InventoryItem and optionally pin the exact child RecipeVersion that produces the same item. A composite FK to RecipeOutput proves this. The link is for planning only.

Planning explosion applies each recipe/batch factor and unit conversion recursively. At each semi-finished node, net eligible existing on-hand and active reservations first; only a shortage may create child production demand under an approved rule. Never count incoming supply or stock twice. Snapshot run time, source versions, inventory projection version and chosen child recipes.

Execution is different: if ganache InventoryItem is issued, actual batch input consumes that lot and does not also consume chocolate/cream. If a separate ganache batch is scheduled, it consumes raw materials and posts ganache output; the parent later consumes that posted lot. Plan facts never move stock.

Cycle prevention traverses version -> output item -> child version -> input. Serialize graph-changing release, use a recursive CTE with visited path, reject revisits and cap depth/nodes; a depth limit alone does not prove acyclicity. Revalidate on planning. No automatic fallback recipe. Cost rollup uses child output cost once; do not also sum its raw inputs. Co-product/by-product allocation needs owner approval. Trace FR-PROD-001..003, BR-PROD-001..004, OQ-PROD-002/OQ-INV-005/006.
