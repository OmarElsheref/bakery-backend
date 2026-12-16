# Fulfillment capacity

`FulfillmentSlotCapacity` records a dated slot's declared limit and unit/dimension (for example number of deliveries, pickups, labor minutes, or constrained production units). Do not assume one order equals one capacity unit. Capacity can be multi-dimensional; store explicitly named constrained resources or reference the Phase 4.7 `ProductionResourceAllocation` rather than duplicating it.

Availability is `limit - confirmed usage - unexpired temporary holds`, computed/updated atomically. A conditional update on remaining capacity, slot row lock, or serializable transaction prevents two concurrent checkouts from overselling. Capacity changes below existing commitments require a controlled exception/review, never invalidating already confirmed orders silently. Temporary holds expire by a recorded lease and release idempotently.

Production-owned output capacity uses Phase 4.7 `ProductionScheduleSlot` and `ProductionResourceAllocation`; Fulfillment stores only its own slot promise/reservation and typed references. Stock uses Phase 4.6 `StockReservation`/`StockReservationAllocation`; do not duplicate stock reservation. Capacity unit, staffing model, exceptional overrides and concurrency isolation remain OQ-FUL-001/003 and OQ-PROD-003.
