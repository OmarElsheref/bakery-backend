# Fulfillments schema

`Fulfillment` is the operational handoff record, separate from `Order.status`. Candidate fields: ID, Order FK/reference, branch, mode (`delivery` or `pickup`), lifecycle status, accepted slot/reservation reference, zone/rule reference, safe address snapshot/reference for delivery, pickup location instructions, recipient snapshot, dispatch/ready/handoff timestamps, and row version. Preserve the Sales order's accepted snapshot; do not overwrite it with mutable CustomerAddress data.

Candidate cardinality is one Fulfillment per Order until partial fulfillment is explicitly approved. If partial fulfillment is needed, model multiple fulfillment records and normalized `FulfillmentItem` quantities that reference OrderItem; ensure allocated/handed-over/failed/cancelled quantities do not exceed eligible order quantities. Never auto-split among branches.

Branch must support chosen mode and be authorized for the order. Create and update are idempotent and audited. Cancellation after dispatch requires workflow coordination with Sales, Finance and Inventory/Production; a failed delivery does not itself restock perishable goods. OQ-FUL-001..004 and OQ-SALES-003 determine lifecycle and cardinality.
