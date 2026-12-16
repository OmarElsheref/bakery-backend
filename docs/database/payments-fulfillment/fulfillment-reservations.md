# Fulfillment reservations

`FulfillmentSlotReservation` temporarily or definitively reserves capacity for a typed order/checkout and slot. Candidate fields: slot and branch IDs, typed checkout/order reference, units/dimension, status, idempotency operation reference, created/expiry/confirmed/released/consumed timestamps, actor/reason, and row version. Unique active reservation for the same operation prevents retries creating duplicate holds.

Create a temporary hold atomically with capacity decrement/check; convert it to confirmed after Sales confirmation under a bounded workflow. On failure release it with a recorded reason. Expiry workers claim due rows, release capacity exactly once, and publish an outbox event. Rescheduling must reserve the replacement first; only after success and customer/owner approval may the original be released. If replacement fails, preserve the old promise.

Stock reservation reuses Phase 4.6 `StockReservation` and allocations; production availability reuses Phase 4.7 schedule/resource allocation. Their lifecycle coordination is a saga-like application workflow with idempotent commands and recovery, not cross-module shared writes or one assumed global transaction. Partial fulfillment and branch transfer rules remain open.
