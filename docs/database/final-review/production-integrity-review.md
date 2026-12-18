# Production integrity review

Production owns Recipe, immutable RecipeVersion/BOM, steps/dependencies, production orders/batches, schedules/resources, material plans, actual work, quality checks, rework genealogy and cost evidence. Inventory remains the owner of physical stock quantities and movement entries.

| Concern | Integrity rule | Open gate |
|---|---|---|
| Recipe release | Released version and its inputs/outputs/steps remain immutable; next change is a new version. | OQ-PROD-001/002, food-safety approval. |
| BOM and options | Snapshot exact recipe/configuration, UOM and conversion used for a batch. Validate dimensions and bounded scaling. | OQ-INV-006, OQ-CAT-002/003. |
| Multi-level planning | Planning explosion is distinct from actual stock issue; consuming a semi-finished item must not also consume its child inputs twice. | Recipe policy and owner acceptance. |
| Capacity/scheduling | ProductionResourceAllocation and schedule records express Production-owned capacity only. | OQ-PROD-003/004 and employee/branch availability decisions. |
| Consumption/output | Actual issue, return, output, waste and quality reclassification use Inventory owner commands and idempotent movement references. | OQ-INV-001..006; no direct balance writes. |
| Quality/rework | Record typed inspection result, actor/template version, rejected quantity and rework genealogy. | Food-safety procedures and responsible roles remain unapproved. |
| Costing | Preserve input/cost evidence and recipe version; distinguish estimate from actual. | Cost method, overhead and COGS require Finance/accounting approval. |

Production status must not be inferred from order payment or fulfillment. Release conditions, made-to-order eligibility, cancellation, labor permissions and production recovery remain owner decisions.
