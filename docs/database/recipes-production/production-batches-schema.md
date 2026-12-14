# Production Batches

`ProductionBatch` -> `production_batches` is one execution of one ProductionOrderItem using one exact RecipeVersion. Fields: UUID PK; unique batch number; order-item/version FKs; Branch; batch sequence; scale rule/factor; planned primary output qty/unit/base; actual start/end; responsible manager; status, quality and costing projections; idempotency key; row_version; UTC timestamps. One order item can split into many batches; one batch can create multiple RecipeOutputs/by-products and multiple lots.

Composite ownership validates batch version matches the approved order item. Version is immutable once work starts. Produced/accepted/rejected/quarantined values derive from output rows; they are never independently editable counters. Partial outputs have cumulative bounds and unique posting idempotency.

Batch inputs/outputs are append-oriented facts. Each physical effect links exactly one Inventory MovementEntry. Production and Inventory writes should commit within one use-case database transaction under the intended modular monolith; if later separated, a durable outbox/reconciliation protocol is required. Quality and cost statuses are separate: physical completion alone does not make stock available or finalize value.

Unique batch number and idempotency key. Index `(branch_id,status,created_at)`, `(production_order_item_id,created_at)`, `(recipe_version_id,created_at)`. FKs RESTRICT. Trace FR-PROD-002/003, BR-PROD-002/003, WF-011, OQ-PROD-002/004, OQ-INV-005.
