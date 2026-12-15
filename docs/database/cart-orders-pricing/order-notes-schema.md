# Order Notes and Instructions

`OrderNote` (`order_notes`) is a communication/instruction record: order FK, optional line FK, author identity/system, category (`CUSTOMER_INSTRUCTION`, `INTERNAL_STAFF`, `PRODUCTION_INSTRUCTION`, `DELIVERY_INSTRUCTION`, `CUSTOMER_UPDATE` candidates), visibility, content, created timestamp, optional correction/revision reference. Separate customer-authored request from staff interpretation and customer-visible update.

Internal operational/financial notes are never returned in customer tracking. Enforce author and branch permission; customer may create only allowed instruction categories for their own order and only within an approved edit window. Corrections append a superseding record; do not silently erase a note relevant to production/dispute. Store customer text as PII-capable content, limit access, avoid logs, and set retention after legal/privacy review.

FKs to order/optional item/user use RESTRICT. Index `(order_id, created_at)` and `(visibility, category, created_at)` only for authorized queues. Trace NFR-SEC-001/003/004, NFR-LOG-002; OQ-SALES-003, OQ-DATA-001, OQ-AUD-001.
