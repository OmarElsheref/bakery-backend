# Review replies and reports

## ReviewReply

ReviewReply records an authorized business response: UUID, product_review_id, version, author_employee_id, body, visibility, created_at, optional supersedes_reply_id. Rows are append-only; correction adds a linked replacement and preserves the prior text for audit. Only one active public reply per review may be exposed. Branch/public identity is branded as the business, not a personal employee account.

## ReviewReport

ReviewReport stores a customer report: UUID, product_review_id, reporter_customer_profile_id, reason_code, safe description, status, created_at, resolved_at, resolver_user_id. Unique reporter/review/open report prevents repetitive submissions while retaining report history. Limit body size and rate; do not allow arbitrary staff/customer identity selection. A report is an allegation, not proof. Report processing creates a moderation queue item; it does not delete the review or modify rating automatically.

Customer may report only public review and may see only their own report status where policy permits. Replies and report details are access-controlled and excluded from public ratings. Retention and abuse controls remain open.

**Trace:** FR-ENG-001 DESIGN_DERIVED, FR-ENG-003 PROPOSED, BR-AUD-001 PROPOSED; OQ-ENG-001, OQ-AUD-002, OQ-DATA-001 OPEN.
