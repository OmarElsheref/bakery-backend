# Product reviews

ProductReview (product_reviews) is one review relationship between a customer, Catalog product, and (if verified-purchase eligibility is approved) one eligible Sales OrderItem. Fields: UUID PK; customer_profile_id uuid NOT NULL; product_id uuid NOT NULL; qualifying_order_item_id uuid NULL until OQ-ENG-001 policy is decided; published_version_id uuid NULL; latest_version_id uuid NOT NULL; visibility_state; created_at/updated_at/withdrawn_at timestamptz. Unique qualifying order item when present. A per-customer/product unique rule is an alternative and must not be added simultaneously without an approved multiple-review policy.

Rating is integer 1 through 5 with a row CHECK. Review body and moderation edits are in ProductReviewVersion. Customer ID must match the owner on the qualifying OrderItem; product ID must match its immutable snapshot. Enforce composite FKs or transaction validation; customer cannot use a guessed order/item ID. Order cancellation, partial/full refund, and completed status eligibility remain open under OQ-ENG-001.

Review reads expose only the currently approved public version. Employee actors cannot rewrite a customer's rating or body. Product archival does not delete review history; Catalog can hide the relationship from browsing while authorized records remain. All FKs use RESTRICT or controlled anonymization after owner retention decisions.

**Trace:** FR-ENG-001 DESIGN_DERIVED; OQ-ENG-001 OPEN; OQ-DATA-001 and OQ-AUD-001 OPEN.
