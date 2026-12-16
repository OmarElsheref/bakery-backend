# Fulfillment items schema

`FulfillmentItem` binds an OrderItem to one operational fulfillment. Suggested fields: fulfillment ID, order-item ID, allocated quantity, delivered/picked-up quantity, failed quantity, cancelled quantity, unit/snapshot, status, and timestamps. Unique `(fulfillment_id, order_item_id)` unless policy permits multiple lots/attempt lines, in which case use a stable line sequence and a separate event ledger.

Quantities are positive exact business units and reconciled under lock: total quantities allocated across fulfillments ≤ ordered quantity; successful handoff ≤ allocated; failed/cancelled quantities cannot also be handed off. Decimal/UOM rules must match Sales/Inventory definitions. Fulfillment does not post inventory movements or alter order line quantities.

Keep a reference to the Sales-owned immutable OrderItem and its snapshot facts needed for the handoff. Referential deletion is restricted after confirmation. Partial fulfillment is currently unapproved; this table can remain a candidate future relation and must not be used to imply that a split order policy exists.
