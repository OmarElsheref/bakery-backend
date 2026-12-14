# Reorder Rules

> **Status: Proposed advisory configuration.** No forecasting or automatic PO creation.

InventoryReorderRule → inventory_reorder_rules: id uuid PK; InventoryItem FK; scope_type BRANCH/LOCATION; nullable branch_id/location_id; minimum_stock, maximum_stock, safety_stock, reorder_point; nullable average_daily_demand and demand_window_days; nullable supplier_lead_time_days; MOQ and suggested quantity; nullable preferred SupplierIngredient FK; status; actor/timestamps.

Exactly one scope selected; location Warehouse must belong to branch. Unique active rule per item/scope. Checks: quantities and lead times nonnegative; min <= max; safety <= max; demand window positive. Preferred supplier mapping must be active and serve same Ingredient; transaction validates cross-domain relation.

Formula candidate: Reorder Point = Average Daily Demand × Lead Time + Safety Stock. Quantities are normalized to InventoryItem base unit/day. Inventory position = eligible on-hand − outstanding reservations + confirmed incoming commitments − confirmed unfulfilled demand not already represented by reservations. Do not double-count reservation or uncertain receipts. Suggested quantity = max(0, maximum − position), then apply MOQ/package conversion with explicit rounding.

Static versus calculated threshold, demand source/window and inbound transfer/PO treatment remain open. No EOQ or forecasting implemented. Index active item/scope and rule threshold. Trace: FR-INV-007; BR-INV-011; OQ-INV-005/006, OQ-PROC-001.
