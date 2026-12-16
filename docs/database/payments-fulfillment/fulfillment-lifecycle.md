# Fulfillment lifecycle

Candidate states: `requested`, `scheduled`, `preparing`, `ready`, `assigned`, `in_transit`, `attempted`, `delivered`, `picked_up`, `failed`, `reschedule_pending`, `cancelled`. Allowed transitions depend on delivery versus pickup mode; store a typed status history with actor/system, timestamp, source, reason and correlation. This vocabulary is provisional, and Order lifecycle remains Sales-owned.

Each state change is checked by an explicit transition policy and emits `FulfillmentStatusHistory` plus outbox intent in the same local transaction. Duplicate commands are idempotent. Terminal `delivered`/`picked_up` facts are corrected by a compensating event with authority, not edited/deleted. A failed attempt may schedule another attempt only within approved safety/quality windows. Never infer stock return from delivery failure.

Sales, Finance, Inventory and Production receive typed events/references; no domain directly mutates another's records. Rescheduling, cancellation, customer absence, refund, perishables and branch changes require OQ-FUL-001..004, OQ-SALES-003 and OQ-FIN-006/007.
