# Quotation acceptance

QuotationAcceptance (quotation_acceptances) records the customer's acceptance of exact terms: UUID PK; quotation_id uuid NOT NULL; quotation_version_id uuid NOT NULL; customer_profile_id uuid NOT NULL; accepted_at timestamptz from server; accepted_terms_sha256 bytea; acceptance_method text; idempotency_key_id UUID reference; optional sales_order_id uuid NULL and UNIQUE; optional supersedes_acceptance_id. Unique operation key and at most one effective acceptance per quotation. Composite FK ensures version belongs to quotation and customer matches the quote.

Accept only if actor maps to the owning authenticated customer, version is currently issued, unexpired, not superseded/cancelled, terms hash matches server-stored version, and no conflicting acceptance already committed. Customer-provided price/total is never trusted. Persist acceptance and idempotency outcome atomically; serialize acceptance against quote revision/expiry. Do not call this a legally compliant electronic signature absent legal review.

The accepted total, currency, deposit, and terms are derived from the immutable version and optionally protected by a hash; copying mutable amounts into acceptance would create another price source. If duplicate evidence fields are later required, assert exact equality at write and reconcile. Order creation is a separate idempotent Sales contract.

**Trace:** FR-CUSTOM-003 PROPOSED, BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..003, OQ-DATA-001 OPEN.
