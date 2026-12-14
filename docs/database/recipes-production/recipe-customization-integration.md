# Product Customization and Recipe Resolution

Catalog owns Product, ProductVariant, ProductConfigurationVersion, option groups/values and ProductAllergen. Production does not copy option definitions or prices. `RecipeOptionRule` maps one exact catalog configuration version and selected option value to one approved effect: add/remove input, substitute input, choose a recipe version, scale output, add packaging, or adjust a step duration. Each effect has typed target FKs and a check/transaction validator; no price effect is accepted.

At order intake, immutable `ProductionConfigurationSnapshot` stores future Sales source line, product variant, catalog configuration version, selected value IDs and needed label/code snapshot, applied rule IDs; the ProductionOrderItem pins the chosen RecipeVersion separately, output size/factor and canonical digest. `ProductionConfigurationSelection` is one selected-value row. Sales order-line FK is a typed forward reference; the Sales schema is absent. Customer inscription and personal notes remain with Sales/Custom Creations; copy only minimal production instructions under restricted access/retention.

Size-defining selections should map to the matching ProductVariant/output. Filling may change BOM only by an approved rule. Packaging/decorations may add inputs/steps; a candle or option with no Production rule has no recipe effect. Revalidate compatibility and dietary restrictions against the accepted snapshot. Do not rerun today's catalog rules against a past order. Catalog/Sales remain price owners.

FR-CAT-008 is TBD; OQ-CAT-001..003, OQ-SALES-001..003 and OQ-PROD-001 remain open. Trace FR-CAT-004/008, FR-SALES-002..005, FR-PROD-001/004/005; WF-012/015.
