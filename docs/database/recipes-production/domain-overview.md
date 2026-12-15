# Recipes and Production Domain Overview

> Proposed design; source requirement statuses are unchanged.

| Owner | Owns | Production consumes through |
| --- | --- | --- |
| Catalog (4.4) | Product, ProductVariant/SKU, option groups/values, ProductConfigurationVersion, catalog allergen assessments | Variant through InventoryItem; exact configuration/value IDs |
| Inventory (4.6) | Ingredient, InventoryItem, UOM/conversions, locations/lots/quality, balance, movements/reservations, waste/cost history | Typed FKs and base-unit snapshots; Production never edits balance |
| Production (4.7) | Recipe/version/BOM/steps, order/batch, schedules/resources, execution, quality evidence, rework and manufacturing costs | Owns these models and transitions |
| Organization (4.3)/Identity (4.2) | Branch, EmployeeProfile/branch assignment, User and dynamic RBAC | Branch and actor FKs, authorization contract |
| Sales/Custom Creations | Accepted order lines and customer commercial snapshots as proposed in [Phase 4.8](../cart-orders-pricing/README.md); Custom Creations quote revisions remain future | Typed forward references; executable schema integration/owner approval remains pending |
| Finance/Audit/Analytics | Accounting choices, centralized audit/retention, cross-domain reports | Source/read contracts, not duplicate ledgers |

A Recipe is a stable definition. A released RecipeVersion has one or more RecipeOutput rows. Each output and each ingredient input references InventoryItem. Product identity is reached through InventoryItem.product_variant_id; Ingredient metadata through its Ingredient subtype. A version can have alternative recipes and multiple outputs. Selection is explicit on the order item; there is no implicit recipe default while OQ-PROD-001/002 remain open.

Phase 4.6 currently allows InventoryItem source types Ingredient or ProductVariant. A semi-finished stock item must therefore be a concrete stockable ProductVariant under this proposal. If internal non-catalog subassemblies are required, extend the Phase 4.6 subtype contract only after owner review; do not invent a polymorphic source.

Cardinalities: Recipe 1:N RecipeVersion; version 1:N inputs/outputs/steps; order 1:N items; item 1:N batches; batch 1:N actual inputs/outputs/steps/checks/costs. Each actual stock effect links to one Inventory MovementEntry. A batch can produce multiple output items/lots.

## Entity count: 47

Recipe, RecipeVersion, RecipeVersionLifecycleEvent, RecipeIngredient, RecipeStep, RecipeStepDependency, RecipeStepMaterial, RecipeOutput, RecipeScalingRule, RecipeSubstitutionRule, RecipeOptionRule, ProductionConfigurationSnapshot, ProductionConfigurationSelection, ProductionOrder, ProductionOrderItem, ProductionBatch, ProductionBatchInput, ProductionBatchInputMovement, ProductionBatchOutput, ProductionBatchStep, ProductionStatusHistory, ProductionSchedule, ProductionScheduleSlot, ProductionWorkstationType, ProductionWorkstation, ProductionEquipment, ProductionCapability, WorkstationCapability, EquipmentCapability, ProductionCapacityRule, ProductionResourceAllocation, ProductionEmployeeAssignment, ProductionLaborEntry, ProductionMaterialPlan, ProductionMaterialRequirement, QualityCheckTemplate, QualityCheckTemplateVersion, QualityCheckItem, ProductionQualityCheck, ProductionQualityResult, ProductionReworkRecord, ProductionCostEstimate, ProductionCostEstimateLine, ProductionCostEntry, ProductionOverheadRate, ProductionCostSummary, ProductionCostAllocation.

## Authorization and audit boundary

Candidate permission keys use Phase 4.2 dynamic RBAC; every protected action checks permission and active actor/resource branch scope. Suggested granular permissions: `production.recipe.read/create/edit/submit/approve/release/archive`; `production.recipe.cost.read`; `production.order.create/approve/cancel`; `production.schedule.plan/publish/reschedule`; `production.resource.allocate/release`; `production.material.plan/reserve/issue/return`; `production.batch.start/complete`; `production.quality.inspect/review/release`; `production.rework.approve`; `production.cost.read/post/adjust`; and `production.report.read`. These names are proposals, not new role or permission tables.

Recipe formulas, process notes, labor rates, cost sources and customer-specific instructions are restricted. Cost access is separate from quantity/production access. Authoring, recipe approval/release, quality release, cost adjustment and audit review should support separation of duties; role names and thresholds remain open. Caller-provided branch IDs are not authority; cross-branch use needs an explicit policy.

Audit-worthy actions include recipe create/edit/submit/approve/release/supersede; substitution approval; order approve/cancel; schedule publish/reschedule; resource/material reservation and release; input issue/return; output posting; inspection and quality release; waste/rework; cost post/adjust/finalize. Preserve actor, branch, timestamp, reason, exact version, source/idempotency and before/after state as appropriate. ProductionStatusHistory is operational history, not Pino logs or a replacement for centralized Audit. Retention remains OQ-AUD-001/002 and OQ-DATA-001.

ProductionConfigurationSnapshot owns a unique `production_order_item_id` FK; ProductionOrderItem owns its exact RecipeVersion. The snapshot stores Catalog choices and rule resolution but not a duplicate version FK, avoiding circular FKs and a second source of truth.

## Blockers

OQ-PROD-001..004 and OQ-INV-005/006 remain OPEN. Sales has a proposed Phase 4.8 logical design, while Custom Creations quote, staff roster, food-safety and Finance expense sources are future. Historical pinning is a design recommendation, not an approval of operating, quality, schedule, or cost policy. See [traceability](requirements-traceability.md) and [open decisions](open-decisions.md).
