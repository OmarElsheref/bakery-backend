# Approved Recipe Substitutions

`RecipeSubstitutionRule` is a bounded, version-scoped exception linking a RecipeVersion/RecipeIngredient to one concrete substitute InventoryItem. Store conversion ratio and compatible unit, maximum amount/share, effective interval, status, author/reviewer/approver User FKs, reason and immutable approval digest. Require positive ratio, valid interval and units; no arbitrary replacement. Rule changes create a new version/approval event.

`ProductionBatchInput` records actual item, original planned line, rule, quantities, conversion/cost snapshots, actor and reason. It never overwrites the authored ingredient. Cost impact can be calculated from the actual cost source; no customer pricing is changed here.

Allergen/quality notes are not safety certification. Catalog ProductAllergen currently describes product/configuration assessments, not ingredient composition. This phase cannot declare unknown substitutions safe. A candidate review state may be `NOT_ASSESSED|REVIEW_REQUIRED|ASSESSED`; any unknown impact blocks representing an order as allergen-safe. Dietary selections must be revalidated against the exact accepted snapshot.

Approval uses existing dynamic RBAC and branch/business scope. Author/approver separation is proposed; OQ-PROD-002, FR-CAT-008/open catalog policy and food-safety decisions remain open. Released rule IDs are retained in batch genealogy. Trace FR-PROD-001/002, FR-CAT-004/008.
