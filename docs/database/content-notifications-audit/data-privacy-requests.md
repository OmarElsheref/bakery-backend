# Data privacy requests

DataPrivacyRequest records an authenticated request without promising a legal outcome: UUID; customer_profile_id/user_id; request_type ACCESS/EXPORT/CORRECTION/DELETION/ANONYMIZATION; identity_verification_state; status RECEIVED/VERIFYING/UNDER_REVIEW/APPROVED/PARTIALLY_APPROVED/REJECTED/PROCESSING/COMPLETED; assigned reviewer; requested_at/verified_at/decided_at/completed_at; safe decision reason; legal-hold/restriction reference; export File reference with short expiry where approved.

One customer may have multiple requests; active duplicate requests can be linked/merged by an explicit operation. Authorize the requester against Identity User and CustomerProfile, verify identity through an approved secure method, and restrict reviewer access/separation. Never put exported data in the database row; store an access-controlled File reference and short-lived delivery authorization. Do not email private exports by default.

Review each owner domain's legal/operational retention and relationships before deletion/anonymization. Customer request does not automatically erase required Order, Payment, Refund, Inventory, Audit, Security, or consent evidence. Record partial denials and scope clearly. Deletion is a controlled owner command with preview, holds, idempotency, audit, and completion evidence; no destructive automation or legal-framework compliance claim is made.

**Trace:** FR-CUS-004 PROPOSED, FR-CUSTOM-004 TBD, FR-AN-002 PROPOSED; OQ-DATA-001, OQ-AUD-001/002, OQ-ID-005 OPEN.
