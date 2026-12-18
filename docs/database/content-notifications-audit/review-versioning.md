# Review versions and attachments

ProductReviewVersion (product_review_versions) stores each submitted body/rating revision: UUID PK; product_review_id uuid NOT NULL; version_number integer; rating smallint; review_text text nullable; language_code char(2); state; created_by_customer_profile_id or actor_user_id; created_at; submitted_at; moderated_at; supersedes_version_id. Unique review/version; CHECK rating between 1 and 5. Version body is immutable after submission.

An edit creates a new PENDING_MODERATION version. Proposed visibility rule: keep the last approved version public until a new edit is approved; explicit withdrawal immediately hides it. The review's published_version_id and latest_version_id identify those separate facts. OQ-ENG-001 may change this rule.

ReviewAttachment is a typed join from review version to File. FKs RESTRICT; unique review-version/file; attach order; public visibility only after the same version passes moderation and file scan is clean. Removal/hide is recorded, not cascade deletion. Scan, privacy, consent for depicted people, and retention are governed by file/security rules.

**Trace:** FR-ENG-001 DESIGN_DERIVED; OQ-ENG-001, OQ-DATA-001 OPEN.
