# Custom request versions

CustomRequestVersion (custom_request_versions) preserves each submitted brief and every accepted clarification/revision: UUID PK; request_id uuid NOT NULL; version_number integer NOT NULL; source enum CUSTOMER_SUBMISSION, CUSTOMER_REVISION, or STAFF_CLARIFICATION; occasion/type; servings; flavor/design/dietary/allergen notes; requested local date/time/timezone; fulfillment preference; indicative budget NUMERIC and currency pair; created_by_user_id; created_at; optional supersedes_version_id.

Unique (request_id, version_number), positive version, valid budget/currency pair, requested local date/time requires an IANA timezone. A version referenced by an issued quotation is immutable. New customer or staff changes create a new row; don't overwrite details used by a feasibility assessment or quotation. File associations point to the exact version through CustomRequestAttachment.

This records customer intent and staff clarification, not price or production authority. Dietary/allergen notes must be explicitly marked unverified; safety assessment belongs to qualified operational owners. Access is limited by customer ownership and scoped staff permission. Retention and redaction rules remain open.

**Trace:** FR-CUSTOM-002 PROPOSED, FR-CUSTOM-004 TBD, BR-CUS-001 PROPOSED; OQ-CUSTOM-003/004, OQ-DATA-001 OPEN.
