# Production feasibility integration

CustomRequestFeasibilityAssessment is one justified addition to the 60 candidates. It records an immutable, version-specific feasibility decision because Inventory, Production, branch operations, and Fulfillment can each change their assessment as dates or requirements change. Fields: UUID PK; custom_request_version_id FK; branch_id FK; assessment_version; result/status; requested date and timezone; Catalog product/configuration references if applicable; typed owner response references; bounded evidence summary; assessed_by_user_id; assessed_at; expires_at; idempotency operation key. Unique request-version/branch/assessment-version and stable owner event keys.

The coordinator requests reads/assessments from Catalog for eligible product/configuration identity; Inventory for ingredient/finished stock feasibility; Production for recipe, ProductionScheduleSlot, resource/labor capacity and estimate; Fulfillment for mode/branch/service slot; and Finance only for cost/tax or deposit rules after those owners define a typed contract.

An assessment is a snapshot, not a reservation or guarantee. Quote preparation pins assessment IDs and expiry. Recheck when issuing/accepting if input versions or requested date changed. Do not reserve stock indefinitely for an unaccepted quotation. Production start requires authorized Sales order state, required verified Finance allocation, fresh capacity approval, and owner commands; custom request state alone is insufficient.

**Trace:** BR-PROD-005 PROPOSED, FR-PROD-004 PROPOSED, FR-CUSTOM-003 PROPOSED; OQ-PROD-001..004, OQ-INV-001..006, OQ-FUL-001/002, OQ-CUSTOM-002/004 OPEN.
