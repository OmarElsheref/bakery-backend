# Custom request messages

CustomRequestMessage (custom_request_messages) models a request conversation without a generic polymorphic chat model. Fields: UUID PK; custom_request_id uuid NOT NULL; sender_user_id uuid NULL only for a narrowly typed system event; visibility CUSTOMER_VISIBLE or INTERNAL_NOTE; body text; created_at timestamptz; optional supersedes_message_id for an authorized correction; safe correlation reference. Messages are append-only. Correct by a new linked message; do not edit text after it may have been seen.

Attachments use the existing typed CustomRequestAttachment association: exactly one of custom_request_version_id or custom_request_message_id is populated, alongside the required file_id. This avoids both a generic owner_type/owner_id reference and a second attachment table. Message attachments inherit the message visibility; internal-note files must never be exposed through customer responses, notifications, exports, or public content.

Customer views filter strictly to CUSTOMER_VISIBLE and the owning CustomerProfile. Internal notes are available only to authorized staff with branch/request scope and never appear in customer serializers, notifications, exports, or public audit payload. Staff identity is recorded through User. Message retention follows the request and legal-hold policy.

**Trace:** FR-ENG-003 PROPOSED; FR-CUSTOM-002 PROPOSED; BR-CUS-001 PROPOSED; OQ-DATA-001, OQ-AUD-001/002 OPEN.
