# Settings versioning and authorization

Changing a setting creates SystemSettingVersion and moves the setting's current/effective pointer under optimistic concurrency using row_version. Validate type, schema, scope, range, and cross-setting constraints before commit. Concurrent updates compare expected version and return conflict rather than lost update. Effective future versions are serialized so overlapping active values cannot produce ambiguous precedence. Rollback creates a new version copied from a chosen prior version; never edit/delete history.

Sensitive configuration change requires granular RBAC permission, reason, business/branch scope, and a business audit event. Separation of requester/approver is proposed for high-risk values but depends on OQ-AUD-002/OQ-ADM-001. Invalidation of cached settings is an outbox-driven idempotent side effect; readers can validate version and safely reload. Published snapshots on orders, quotations, payments, recipes, and promotions remain unchanged by current setting changes.

Infrastructure secrets, private keys, provider credentials, database URLs, and encryption keys do not belong in SystemSetting. Use a separate secret-management configuration outside the database. Configuration deletion is archival and cannot invalidate already referenced versions.

**Trace:** BR-AUD-001 PROPOSED; OQ-ADM-001, OQ-AUD-002, OQ-OPS-001/002 OPEN.
