# Support tickets schema

SupportTicket (support_tickets) is a customer-service conversation/case, not a replacement Order or workflow. Fields: UUID PK; unique ticket_number; customer_profile_id uuid NOT NULL; category_id uuid nullable; branch_id uuid nullable; optional one typed related reference among order_id, custom_request_id, payment_id (CHECK at most one unless a reviewed join is later required); subject; priority; state; created_at/updated_at/closed_at; created_by_user_id; optional SLA policy/version/deadline snapshot.

SupportCategory is a controlled lookup candidate: UUID, unique stable code, bilingual labels, enabled flag, sort order, timestamps. It is not an arbitrary event handler or permission grant; changes are audited and historical ticket category snapshots persist. Exact taxonomy is unapproved.

Customer has many tickets; branch/category may classify many tickets. Optional related-resource FKs use RESTRICT. If Payment/Refund is involved, store only the typed reference and minimal issue context; never copy card data, provider secrets, or private notes. Public queries enforce customer ownership; staff queries enforce dynamic RBAC plus branch/resource scope. A branch ID supplied by client is validated against actor access.

**Trace:** FR-ENG-003 PROPOSED, BR-CUS-001 PROPOSED, BR-ORG-003 PROPOSED; OQ-ENG-002, OQ-ADM-001, OQ-DATA-001 OPEN.
