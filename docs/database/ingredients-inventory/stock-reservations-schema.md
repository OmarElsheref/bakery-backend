# Stock Reservations and Lot Allocations

> **Status: Proposed reservation owner.** Cart intent alone does not reserve stock; timing is unresolved.

StockReservation → stock_reservations: id uuid PK; unique reservation number; branch FK; owner_type ORDER/PRODUCTION; exactly one nullable typed source FK (proposed [Phase 4.8 Sales Order](../cart-orders-pricing/orders-schema.md) or Production order); status; expires_at nullable; confirmed/released timestamps; creator User; row_version; idempotency key; timestamps. Each create/confirm/consume/release action has an InventoryOperation with typed stock_reservation_id FK; quantity-changing actions also append movements. Physical FK application remains gated on schema integration and OQ-INV reservation policy.

StockReservationItem → stock_reservation_items: id uuid PK; reservation FK; line_number; inventory_item FK; required_base_quantity; allocated_base_quantity; consumed_base_quantity; released_base_quantity; requested_use_at; status; timestamps. Unique reservation/line. Required > 0; quantities >= 0. Reconciliation: allocated = consumed + released + outstanding; outstanding = allocated − consumed − released; allocated <= required unless approved.

StockReservationAllocation → stock_reservation_allocations: id uuid PK; reservation item FK; inventory_item/location/optional lot; allocated/consumed/released base quantity; allocation rank snapshot; balance row version; created_at. Composite FK to balance grain; unique item/grain. One requirement can split across lots and locations. Null lot is allowed only for non-lot items.

Reservation creation locks eligible StockBalance rows in deterministic order, checks on-hand minus existing reservations, writes allocation rows and RESERVATION movement entries, and increments reserved projection atomically. No physical decrement. Concurrent caller either obtains remaining stock or fails/partially allocates under an explicitly approved policy.

Reserved goods must be released before quality restriction, expiry exclusion, return, transfer or waste. Permission and branch scope use existing RBAC. Index active reservation by branch/status/expiry; unique source owner/idempotency; allocation by item/location/lot. All owner/history FKs RESTRICT. Trace: FR-INV-005; BR-INV-005/006; WF-005/011/012; NFR-CONC-001/TX-001/IDEMP-001; OQ-INV-001/002/003, OQ-PROD-001.
