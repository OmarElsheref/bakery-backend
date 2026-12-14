# Immutable Inventory Movement Ledger

> **Status: Proposed append-only stock source.** Posted records cannot be edited/deleted; correct with compensating operation.

## Three-part posting model

InventoryOperation → inventory_operations gives one idempotent identity to a stock-posting/state action: id uuid PK; operation_code; operation_type; unique idempotency_key; branch_id FK Branch; actor_user_id FK User; optional stock_reservation_id FK StockReservation for reservation lifecycle actions; occurred_at/posting_at timestamptz; reason; POSTED/REVERSED; optional reversed operation FK; request_id; created_at. It deliberately has no generic source_type/source_id. Each typed source row has its own unique FK to the operation (for example, GoodsReceipt.inventory_posting_reference or StockTransferDispatch.inventory_operation_id), so the database proves the source association. Source row and operation are created in the same transaction.

StockMovement → stock_movements is one posted ledger header: id uuid PK; inventory_operation_id UNIQUE FK; movement_type constrained text; effective_at/posting_at; optional reference/currency; actor/reason snapshot when needed. One operation may have many entries.

StockMovementEntry → stock_movement_entries: id uuid PK; movement_id FK; line_number; inventory_item_id; stock_location_id; optional inventory_lot_id; quality_state; quantity_delta_base numeric(24,9) candidate; reserved_delta_base numeric(24,9) default 0; original quantity/unit and conversion/version snapshot; optional unit cost/currency; source/destination location; created_at. Unique movement/line. Each row identifies one balance grain.

## Signed effects

| Type | On-hand effect | Reserved/quality effect |
| --- | --- | --- |
| OPENING_BALANCE | Controlled +/− opening quantity | Initial quality bucket |
| PURCHASE_RECEIPT | + accepted physical quantity | AVAILABLE or PENDING_INSPECTION |
| PURCHASE_RETURN | − source quantity | Release reservation first |
| PRODUCTION_CONSUMPTION | − ingredient quantity | Consume linked reservation when used |
| PRODUCTION_OUTPUT | + product/lot quantity | Explicit output quality state |
| SALE | − finished goods | Issue linked reservation |
| CUSTOMER_RETURN | + only after disposition | Usually quarantine first |
| TRANSFER_OUT / TRANSFER_IN | Paired source − / transit or destination + | Lot and cost preserved |
| RESERVATION | 0 | Reserved +q |
| RESERVATION_RELEASE | 0 | Reserved −q |
| WASTE / EXPIRATION | − disposed physical | Not also deducted on quarantine |
| ADJUSTMENT_IN / OUT | Approved + / − | Unique source count/adjustment |
| QUARANTINE / RELEASE | Net physical 0 | Reclassify equal quantities |
| REVERSAL | Opposite referenced effect | New linked operation and reason |

For physical transfer A→B, one entry is −q and one +q; total physical delta is zero. Quality reclassification uses −q old state and +q new state at same item/location/lot. Reservation increases reserved only, not on-hand. Consumption is physical −q and reserved −q. Release is reserved −q only.

All movement quantities are in canonical base UOM; original unit, conversion factor/version, cost and currency are immutable snapshots. Unique operation/idempotency and source keys stop retries. Application DB role must deny UPDATE/DELETE on posted history; correction is compensating only. Ledger and StockBalance projection update in the same transaction. Index item/location/lot/time/id, location/item/time, operation and type/time. Partition only after measured volume needs.

Trace: FR-INV-003; BR-INV-002/010; NFR-IDEMP-001/TX-001/CONC-001.
