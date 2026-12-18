# Recipes and Production Database Design - Phase 4.7

> **Status: proposed design for owner review.** Documentation only. No application behavior, executable schema, database, migration, or seed data is created.

This design covers recipe identity/versioning, multi-level BOM, order demand, batches, actual inputs/outputs, scheduling/capacity, quality, rework, cost evidence and lot genealogy. It extends Phase 4.4 Catalog, Phase 4.6 Inventory, Phase 4.3 Branch/Employee and Phase 4.2 Identity/RBAC.

Catalog owns Product/ProductVariant and option configuration. Inventory owns Ingredient, InventoryItem, units, lots, balances, movements, reservations, waste and inventory cost history. Production owns recipes, orders, batches, execution, quality evidence and manufacturing cost facts. Production references InventoryItem for all inputs/outputs; Inventory alone posts physical stock. Sales owns accepted order/customer snapshots as proposed in [Phase 4.8](../cart-orders-pricing/README.md); Production stores only the production-relevant pinned configuration.

## Documents

- [Domain overview](domain-overview.md), [recipes](recipes-schema.md), [versions](recipe-versions-schema.md), [version lifecycle](recipe-version-lifecycle.md)
- [BOM inputs](recipe-ingredients-schema.md), [outputs](recipe-outputs-schema.md), [scaling](recipe-scaling.md), [steps](recipe-steps-schema.md), [substitutions](recipe-substitutions-schema.md), [customization](recipe-customization-integration.md), [multi-level BOM](multi-level-bom.md)
- [Production types](production-types.md), [orders](production-orders-schema.md), [order lifecycle](production-order-lifecycle.md), [batches](production-batches-schema.md), [batch inputs](production-batch-inputs-schema.md), [outputs](production-batch-outputs-schema.md), [steps](production-batch-steps-schema.md), [status history](production-status-history.md)
- [Workstations](production-workstations-schema.md), [equipment](production-equipment-schema.md), [capacity](production-capacity-rules.md), [scheduling](production-scheduling-schema.md), [resource allocation](production-resource-allocations.md), [employee assignments](production-employee-assignments.md), [labor](production-labor-entries.md)
- [Material planning](material-requirement-planning.md), [Inventory reservations](inventory-reservation-integration.md), [consumption variance](material-consumption-variance.md), [yield](production-yield.md)
- [Quality templates](quality-check-templates-schema.md), [checks](production-quality-checks-schema.md), [disposition](quality-disposition.md), [waste](production-waste-integration.md), [rework](production-rework-schema.md)
- [Estimated cost](estimated-production-cost.md), [actual cost](actual-production-cost.md), [overhead](production-overhead-rates.md), [cost summaries](production-cost-summaries.md), [Inventory valuation](inventory-valuation-integration.md)
- [Traceability](batch-traceability.md), [Sales integration](sales-integration.md), [reporting](production-reporting.md), [38 worked examples](business-examples.md)
- [Entity dictionary](entity-dictionary.md), [ERDs](recipes-production-erd.md), [constraints](constraints-and-indexes.md), [transactions](transaction-boundaries.md), [Prisma examples](proposed-prisma-models.md), [traceability](requirements-traceability.md), [open decisions](open-decisions.md), [ADR 008](../../decisions/008-recipes-production-architecture.md)

The proposal contains **47 Production-owned entities**: the 30 candidates in the brief plus 17 justified records for lifecycle events, step/material relations, scaling, immutable configuration snapshots, schedule slots, capability joins, planning snapshots, template versioning and cost allocation. [The dictionary](entity-dictionary.md) lists every entity and its integrity/lifecycle contract.

Released RecipeVersion content is immutable; approved items and batches pin the exact version. BOM explosion is planning only. If a semi-finished InventoryItem is physically consumed, its raw inputs are not consumed again. Inventory movement entries remain the only physical ledger. Quality/status/cost projections do not independently make stock available.

OQ-PROD-001..004, OQ-INV-001..006, Catalog/Sales/Finance, food safety, staff availability, retention and database-version questions remain open. See [open decisions](open-decisions.md) and the proposed [Sales production-requirement contract](../cart-orders-pricing/production-requirements-integration.md).

### Phase 4.9 forward reference

Fulfillment slot availability must coordinate with Production-owned ProductionScheduleSlot and ProductionResourceAllocation through typed owner commands; it must not duplicate production capacity. Confirmed order/slot state is not production completion or inventory availability. Late payment, rescheduling and cancellation require idempotent recovery between Sales, Finance, Inventory, Production and Fulfillment. See [Phase 4.9](../payments-fulfillment/README.md); OQ-PROD-001..004, OQ-INV-001..006 and OQ-FUL/Sales/Finance decisions remain open.

### Phase 4.10 forward reference

A product reward becomes a Sales/fulfillment request and may require Production capacity only through the existing Production owner contract; Marketing does not promise made-to-order capacity or modify recipes/batches. Production uses the accepted product/configuration and Inventory's stock effects under its established ownership boundaries. Reward availability, made-to-order eligibility, and schedule policy remain open under OQ-MKT-005, OQ-PROD-001..004, and OQ-INV-001..006. See [Phase 4.10](../marketing-loyalty/README.md).

### Phase 4.11 forward reference

CustomRequestFeasibilityAssessment snapshots Production owner responses for one request version/branch/date; it does not create a ProductionOrder, reservation, or capacity promise. After exact quotation acceptance, required verified Finance allocation, Sales order authorization, and fresh schedule/recipe checks, the coordinator requests Production-owned capacity/order changes. Production records actual execution and Inventory records physical movements. BR-PROD-005 remains PROPOSED; OQ-CUSTOM-002..004 and OQ-PROD-001..004 stay open. See [Phase 4.11](../content-notifications-audit/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.