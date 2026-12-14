# Transfer Dispatches and Receipts

> **Status: Proposed multi-event custody model for partial dispatch and receipt.**

StockTransferDispatch table: id uuid PK; transfer FK; dispatch number unique per transfer; unique inventory_operation_id FK InventoryOperation; dispatched_at; actor; optional carrier/reference; unique idempotency key; status; created_at.

StockTransferDispatchItem table: id uuid PK; dispatch FK; transfer-item FK; inventory item; optional lot; source and transit locations; dispatched base quantity; cost/currency snapshot; unique source_movement_entry_id and transit_movement_entry_id FKs. Composite FKs prove item, lot and route agree. A dispatch's paired entries belong to its one operation; one transfer can have multiple dispatches.

At dispatch, source on-hand decreases and controlled transit increases atomically. Transit is physical but never allocatable. Lot and cost remain traceable.

StockTransferReceipt table: id uuid PK; transfer FK; receipt number unique per transfer; unique inventory_operation_id FK InventoryOperation; received_at; receiving actor; unique idempotency key; DRAFT/POSTED status; discrepancy notes.

StockTransferReceiptItem table: id uuid PK; receipt FK; dispatch-item FK; received/damaged/lost/rejected/accepted quantities; discrepancy reason; quality disposition; cost snapshot; unique transit_movement_entry_id and destination_movement_entry_id FKs when accepted physical stock is added. Cumulative quantities cannot exceed dispatched quantity. Accepted plus explicitly dispositioned loss/damage/rejection reconciles handled quantity; unhandled remainder remains in transit. Whether damaged goods remain physical in quarantine or count as loss is unresolved.

Receipt reduces transit; only accepted amount enters destination AVAILABLE. Nonaccepted amount remains in transit/quarantine until disposition. Return to source is a new custody transfer, not a rewrite. Index open dispatch by transfer/time and transit location/lot; receipts by transfer/time; unique source idempotency. Trace: FR-INV-006; BR-INV-007; WF-013; NFR-TX-001/CONC-001/IDEMP-001; OQ-INV-004/006.
