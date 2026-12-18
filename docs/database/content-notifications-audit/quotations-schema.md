# Quotation identity

Quotation (quotations) is a stable custom-commercial proposal identity, distinct from ordinary Sales PriceQuote. Fields: UUID PK; unique quote_number; custom_request_id uuid NOT NULL; customer_profile_id uuid NOT NULL; branch_id uuid NOT NULL; current_version_id uuid NULL until issued; accepted_version_id uuid NULL; assigned_employee_id uuid NOT NULL; status text; created_at/updated_at/closed_at timestamptz; row_version integer.

One request may have multiple quotations only where the owner approves a replacement/additional quote. Each quotation has many immutable QuotationVersion rows and at most one accepted version. Quote/customer/request ownership must match; enforce composite FKs or a transaction invariant. Accepted version pointer must reference a version of this quotation. Use RESTRICT; supersede/cancel instead of deleting.

Quotation identity has lifecycle state separate from CustomRequest status, Sales Order status, Finance payment status, and Production status. It does not represent a payable, deposit balance, or order. It cannot be accepted through a staff or unauthenticated customer route.

**Trace:** FR-CUSTOM-003 PROPOSED, BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..003, OQ-FIN-001/002, OQ-ADM-001 OPEN.
