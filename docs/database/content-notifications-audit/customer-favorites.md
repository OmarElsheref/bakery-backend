# Customer favorites

CustomerFavorite (customer_favorites) captures the design-derived save/remove action. Fields: UUID PK or composite key; customer_profile_id uuid NOT NULL; product_id uuid NOT NULL; created_at timestamptz; optional removed_at for audit-preserving soft removal if required. Unique active customer/product pair; indexes by customer/time and product only where needed. FKs to CustomerProfile and Catalog Product use RESTRICT.

FR-ID-004 requires authentication for favorites; FR-CUS-003 is DESIGN_DERIVED. Derive customer_profile_id from authenticated User and enforce ownership on every read/delete. Never accept another profile ID as proof of authorization. If a guest saves an item, do not create a persisted guest principal; show an authentication prompt consistent with FR-ID-005.

An archived/unavailable product does not delete a favorite or imply current branch availability. API may show it as unavailable and offer removal. Duplicate create is idempotent/upsert under the unique customer-product key. Do not recreate the omitted generic CustomerPreference table; favorites are a specific relationship with its own required use case.

**Trace:** FR-ID-004 APPROVED, FR-CUS-003 DESIGN_DERIVED, BR-CUS-001 PROPOSED; OQ-DATA-001 OPEN.
