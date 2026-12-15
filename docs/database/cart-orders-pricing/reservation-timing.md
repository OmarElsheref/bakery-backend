# Reservation Timing and Recovery

Cart add/edit and PriceQuote creation do not reserve stock or production capacity. Timing below is a design option matrix, not an approved policy.

| Path | Candidate point | Failure handling |
|---|---|---|
| Online payment | At order submission/payment authorization boundary; short temporary hold may be considered | Payment failure/expiry releases once; late success after expiry does not auto-confirm; attempt fresh reservation under approved rule or escalate Finance/refund |
| Cash order | At authorized order confirmation | If resources unavailable, do not confirm; retry/offer alternative according to policy |
| Checkout expires | Release a temporary hold only if a hold was actually created | Idempotent release; no silent stranded reservation |
| Production start | Inventory reservation for ingredients and Production capacity are separate contracts | Coordinate both; partial success is compensated/reconciled |
| Cancellation | Release unconsumed quantities only | Consumed materials/output are never reversed by Sales |
| Fulfillment | Inventory consumption follows handoff/fulfillment contract | Unique operation prevents duplicate consumption |

Previously suggested 15-minute online hold is illustrative only. Distinguish checkout hold from confirmed-order reservation. Inventory owns reservation lifecycle; Production owns capacity; Finance owns verified payment state. Never hold PostgreSQL locks across a remote provider call. If payment succeeds late, retain verified Finance event, do not silently confirm unavailable order; attempt fresh reserve only if owner policy permits, else hold for reconciliation/cancel/refund escalation. OQ-INV-001/002, OQ-PROD-003/004, OQ-FIN-003/004/007 and OQ-SALES-003 are blocking.
