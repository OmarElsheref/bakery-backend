# Inventory Alerts

> **Status: Proposed alert state, not delivery.** Notifications is a future domain.

InventoryAlert → inventory_alerts: id uuid PK; InventoryItem FK; branch/location scope; nullable lot; nullable source inventory_operation_id FK; alert type LOW_STOCK/OUT_OF_STOCK/OVERSTOCK/NEAR_EXPIRY/EXPIRED_STOCK/QUALITY_HOLD/REORDER_REQUIRED/COUNT_VARIANCE/TRANSFER_DISCREPANCY; severity; triggering value; threshold snapshot; detected_at; status ACTIVE/ACKNOWLEDGED/RESOLVED; acknowledgment actor/time; resolved_at; dedupe key; created/updated. A lot-specific alert may link InventoryLot; a movement/event alert links InventoryOperation; neither is a polymorphic source ID.

At most one active alert per canonical condition: item + scope + optional lot + type + rule version. Use partial unique indexes with null-safe semantics or separate null/non-null keys. Repeated detector run returns existing active row. Acknowledgment does not resolve physical issue; resolution records evidence/time. Reopening uses a new event/history or alert row by explicit policy.

Candidate detection derives low/out/overstock from eligible inventory position; near expiry from configured warning window; expired/quality hold from state; count and transfer discrepancy from source records. Alert is workflow state, not authoritative stock or KPI. Delivery/channel/consent belongs to Notifications.

Permission inventory.alert.read/manage is branch-scoped. Cost values require separate cost permission. Index status/severity/time; branch/location/type; lot; unique dedupe. Trace: FR-INV-007, BR-INV-011 PROPOSED; NFR-IDEMP-001; OQ-ENG-002, OQ-INV-004.
