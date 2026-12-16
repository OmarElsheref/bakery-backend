# Fulfillment status history

`FulfillmentStatusHistory` is an append-only transition log: fulfillment ID, prior status, new status, event kind, actor/system reference, event and recorded timestamps, source command/idempotency reference, reason code, correlation/causation ID, and bounded sanitized metadata. Unique command/event identity blocks duplicate transitions. Index by fulfillment and event time; status/time supports operational queues.

Reject illegal transitions at the owner application boundary and preserve the failed command as safe audit evidence where needed. Do not accept arbitrary client-supplied prior status. A correction records a new authorized compensating transition; history is never rewritten. Avoid copying customer address or free-text notes into transition metadata.

`DeliveryAssignment` records assignment history separately and does not replace fulfillment-state history. Audit/security events remain subject to the central audit boundary and retention decision. Exact history retention and visibility remain OQ-AUD-001/002 and OQ-DATA-001.
