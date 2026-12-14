# Quality Check Templates

`QualityCheckTemplate` is a stable bilingual identity/code and scope, with `QualityCheckTemplateVersion` as immutable criteria and `QualityCheckItem` as version child. A version can apply to a ProductVariant, RecipeVersion output or step through typed optional target FKs with a validated scope. Fields include version number/status, reviewer/approver, effective dates and digest. Items include sequence, bilingual criterion, measurement type `BOOLEAN|NUMERIC|CATEGORICAL|TEXT`, expected/code/min/max value, unit where numeric, mandatory/critical flags and instructions.

Use typed columns for expected and measured values; enforce one value shape matches measurement type. Numeric min/max require same UOM. Categorical expected values come from the released template version and are not free-form. Release freezes template content; a new version supersedes it. Historical checks retain the exact version and item.

No legal temperature, shelf-life, contamination or allergen thresholds are supplied or inferred. Numeric limits are nullable until approved by qualified owner. A template passing is not itself a stock state. FKs RESTRICT; indexes active template by scope/effective date and version/item sequence. Trace FR-PROD-002, NFR-DATA-002, OQ-PROD-002, food-safety policy TBD.
