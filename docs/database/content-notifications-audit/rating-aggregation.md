# Rating aggregation

Authoritative product ratings are calculated from the current approved public ProductReviewVersion for eligible ProductReview rows. For each product, average is SUM(rating)::numeric / COUNT(*); count is the number of included rows; distribution counts each integer from 1 through 5. Verified purchase count is a subset whose qualifying OrderItem remains eligible under the owner-approved review rule. Empty set returns no rating and zero count, not fabricated zero-star reviews.

Exclude PENDING_MODERATION, REJECTED, HIDDEN, and WITHDRAWN versions; include the prior approved version while an edit is pending under the proposed visibility rule. One review relationship contributes at most one rating. Do not count replies/reports or versions separately.

Start with a query or rebuildable materialized/read projection. If Catalog stores a cache, source reviews remain authoritative; update transactionally when practical, reconcile periodically, and rebuild from eligible published rows. Cache key includes product and publication/moderation revision. No fake rating seed data is permitted.

**Trace:** FR-CAT-002/003 DESIGN_DERIVED, FR-ENG-001 DESIGN_DERIVED, FR-AN-001 PROPOSED; OQ-ENG-001, OQ-OPS-001 OPEN.
