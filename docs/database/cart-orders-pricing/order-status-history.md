# Order Status History

`OrderStatusHistory` (`order_status_history`) is append-only operational history: `id uuid PK`; `order_id uuid NOT NULL`; state dimension (`COMMERCIAL`, or permitted Sales-owned dimension only); previous/new state; actor User/customer or explicit system actor; source operation; reason; timestamp; customer visibility class; correlation/event ID. Sales does not authoritatively store Finance, Production, Inventory or Fulfillment transitions; it may retain typed source event references or a read projection separately.

Transition insert and current status update occur atomically in the Sales transaction. Require `previous_state` equal current row state under lock/version check. Customer timeline query filters to `CUSTOMER_VISIBLE`; internal notes/reasons remain private. This is operational workflow evidence, not centralized security audit. Sensitive approvals also emit Audit-domain events.

FK to Order is RESTRICT; user actor is optional if system-generated. Index `(order_id, created_at)`, `(new_state, created_at)` for authorized queues, unique source operation/dimension for dedupe. No delete/update by normal role. Trace FR-SALES-006, BR-SALES-003/005, NFR-LOG-002, NFR-DATA-002; OQ-SALES-003, OQ-AUD-001/002.
