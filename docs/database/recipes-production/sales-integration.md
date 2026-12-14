# Sales and Custom Order Integration

Sales owns Cart, accepted order/line, payment state and historical commercial price/selection snapshot. Custom Creations owns customer brief, quote revisions and acceptance. Those schemas are absent; Production defines typed future FKs to SalesOrderLine and accepted CustomQuoteRevision, not new order entities and not generic source IDs.

For READY_MADE, Sales/Inventory reserve existing finished ProductVariant stock. For MADE_TO_ORDER, approved ProductionOrderItem pins ProductVariant/InventoryItem, accepted configuration snapshot and RecipeVersion; Ingredient/capacity reservations follow OQ-PROD-001. HYBRID behavior is unresolved. Never reserve finished stock and then reserve/consume ingredients to manufacture the same already-stocked unit.

Order intake validates option membership/version, recipe rule resolution, branch, capacity and due-time. Production stores the configuration IDs and digest needed to execute; Sales remains authoritative for full customer details, price, payment and accepted option payload. Inscription and contact data are omitted or copied minimally with restricted scope.

Accepted ProductionBatchOutput is linked to order item but becomes fulfillable only after the quality disposition is approved and Inventory confirms the relevant quantity is AVAILABLE. Fulfillment owns delivery/pickup readiness. Cancellation releases unissued Inventory/resource reservations but cannot erase posted consumption or outputs. Partial fulfillment/cancel/refund policy remains with Sales/Finance. Trace FR-SALES-002..007, FR-FUL-001/002, FR-PROD-004/005, WF-012/015; OQ-PROD-001, OQ-SALES-001..003, OQ-FUL-001..004, OQ-CUSTOM-001..004.
