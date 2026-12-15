# Order Returns

`OrderReturn` (`order_returns`) records a customer return/complaint request; `OrderReturnItem` stores original OrderItem, requested/approved quantity, reason (`WRONG_PRODUCT`, `DAMAGED_PRODUCT`, `QUALITY_COMPLAINT`, `MISSING_ITEM`, `LATE_DELIVERY`, `OTHER` candidates), evidence references, inspection result, disposition, replacement/refund eligibility and timestamps. These reason codes are examples, not legal or operational restrictions.

Enforce positive request quantity and prevent total approved returns from exceeding eligible fulfilled quantity. Because eligibility spans rows, serialize with an order-item lock or equivalent conditional update. Return, complaint, replacement and refund are distinct facts. Customer return does not automatically re-enter sellable Inventory. Inventory owns inspection disposition/quarantine/movement; production/quality owners define food-safety handling. Finance owns refund transaction. A replacement is a new linked order/revision path, not an edited original return line.

Evidence media uses secure Media ownership reference, not blobs in Sales. Keep access customer-owned and staff permission-scoped; retention of photo/PII requires OQ-CUSTOM-004/OQ-DATA-001. Trace FR-SALES-007 TBD, NFR-SEC-001/004, NFR-IDEMP-001; OQ-FIN-007, OQ-INV-004, OQ-AUD-001/002.
