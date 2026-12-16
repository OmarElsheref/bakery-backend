# Delivery assignments schema

`DeliveryAssignment` is append-only and records each assignment or reassignment: fulfillment ID, current agent ID, previous assignment ID/previous agent reference when reassigned, assigned actor, assigned time, reason, status (`active`, `superseded`, `cancelled`, `completed`), and ending time. A partial unique constraint should allow at most one active assignment per fulfillment. Validate agent's active branch membership at the point of assignment.

The candidate list separately names `DeliveryAssignmentHistory`. This design omits that extra table: retaining prior/new agent and reason on successive immutable assignment rows preserves history without a second source of truth. Fulfillment lifecycle transitions remain in `FulfillmentStatusHistory`. This consolidation is the one reduction from the candidate list's corrected 43 to 42 retained entities.

Assignment changes use an optimistic version/lock to prevent concurrent active assignments; append new row and supersede old row atomically. Manual reassignment requires a reason and authorization. No dynamic GPS trail is collected. Reassignment rules before/after dispatch remain OQ-FUL-003.
