# Production Orders and Items

## ProductionOrder

`production_orders`: UUID PK; unique non-recycled order number; Branch FK; production type/priority; planned start, due and completion instants; branch-local schedule date/time-zone snapshot; requester/manager/approver User FKs; independent approval/schedule/material/execution/quality state projections; notes; idempotency key; row_version and UTC timestamps. One order contains many output items.

Typed sources: nullable `sales_order_line_id` (proposed Sales target in [Phase 4.8](../cart-orders-pricing/order-items-schema.md)), `custom_quote_revision_id` (future Custom Creations), `material_plan_id` (Production); checks require a source compatible with type. Manual replenishment records requester/reason. No polymorphic source_type/source_id. Phase 4.8 supplies a proposed Sales entity target, but final FK DDL remains blocked on owner approval, executable schemas and cross-domain transaction design. Validate source and branch consistency transactionally.

## ProductionOrderItem

`production_order_items`: UUID PK; order FK/line; target output InventoryItem FK; exact RecipeVersion FK; planned qty/UOM/base qty; due instant; optional cost estimate; the one-to-one ProductionConfigurationSnapshot owns its FK to this item; state projection. Composite FK proves selected RecipeVersion has a RecipeOutput for the target InventoryItem. One line targets one primary output; one order can mix products. Product/price remain Catalog/Sales-owned.

Completed/rejected/remaining quantities and actual costs derive from batch outputs/cost facts, not separate writable totals. Several batches may fulfill one line. Once work starts, version/config are pinned; replanning requires an authorized new item revision before consumption. FKs RESTRICT. Index `(branch_id,execution_status,due_at)`, order/line, recipe/output and typed source unique keys. Trace FR-PROD-004/005, FR-SALES-004/005, BR-PROD-005, WF-012/015, OQ-PROD-001/003/004.
