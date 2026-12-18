# System settings

SystemSetting is a stable typed setting identity scoped to the one business or one Branch: UUID; unique key plus scope kind/branch_id; data_type; validation_schema_code; current_version_id; enabled; created/updated actor/time; row_version. Branch FK is nullable only for business-wide scope, with CHECK tying scope kind to nullability. No tenant key.

SystemSettingVersion stores immutable typed value (bounded jsonb or explicit typed columns), positive version number, effective_at, optional expires_at, updated_by_user_id, change_reason, approval reference if later approved, created_at, rollback reference. Unique setting/version; validity checks; no secrets or infrastructure credentials. A stable registry defines type, validator, scope, owner, sensitivity, and precedence. Values are validated on write and again on use.

Use explicit precedence: domain-owned configuration first; then approved branch-specific setting; then approved business-wide fallback. Do not duplicate Catalog price, Finance tax/payment, Inventory reservation, Production capacity, Marketing points, Organization hours, or Identity/security settings in a generic key/value store. Critical behavior stays in typed owner configuration. Every setting read has a documented default and missing/invalid behavior; unknown key fails closed.

**Trace:** FR-ORG-002 PROPOSED, FR-CONT-001 PROPOSED, OQ-ADM-001 OPEN.
