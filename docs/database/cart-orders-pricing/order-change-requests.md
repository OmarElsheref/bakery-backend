# Order Change Requests

`OrderChangeRequest` (`order_change_requests`) is a workflow request, separate from an accepted `OrderRevision`. It stores order, requester and role, request type and reason, bounded requested change details, status (`SUBMITTED`, `QUOTED`, `APPROVED`, `REJECTED`, `WITHDRAWN`, `COMPLETED` candidates), revised PriceQuote, inventory/production/fulfillment impact references, financial delta summary, approver/customer acceptance and timestamps.

Candidate changes include quantity, product/customization, address, fulfillment slot and instructions. Validate customer ownership/staff permission; after confirmation, reject direct edits. Revalidate all affected Catalog, Inventory, Production, Fulfillment, coupon/tax and payment conditions. Approval creates a new OrderRevision only after required customer consent and external resource changes have a safe idempotent plan. If additional payment or partial refund is needed, Finance owns it. Do not expose internal impact/cost details to customer.

Unique idempotent request operation and row version prevent duplicates/lost decisions. Keep rejected requests per approved retention. Trace FR-SALES-007 TBD, BR-SALES-002/004/005, OQ-SALES-003, OQ-FIN-006/007, OQ-FUL-003/004, OQ-PROD-001..004.
