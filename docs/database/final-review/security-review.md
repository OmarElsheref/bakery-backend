# Security review

## Database design controls

- Use least-privilege database roles for application runtime, migration execution, backup, reporting, and audit review. Exact role grants await deployment design.
- Keep credentials, refresh secrets, MFA recovery material, provider secrets, raw payment credentials, signed URLs and private object keys out of logs, generic settings, business payloads and public response models.
- Store token/secret digests or secret-manager references where the Identity/provider design requires them; exact algorithms and key lifecycle are not approved in this phase.
- Use parameterized access through repository-owned Prisma/SQL adapters; do not construct dynamic SQL from user-controlled setting or rule data.
- Bound and validate JSONB, notification template variables, promotion conditions and content section configuration. Never execute administrator-authored scripts or expressions.
- Enforce customer ownership, branch scope and default-deny RBAC in the resource-owning module on every command/read.
- Files remain private until detected type/signature, size/dimension limits and exact-version scan outcome are accepted. Never trust client MIME, filename or a UUID.
- Separate customer-facing messages from staff internal notes and cost/financial fields. Apply field-level allow-lists to export and audit views.
- Preserve immutable financial, inventory, consent, accepted quote/order, and released recipe evidence through correction records rather than mutation.
- Define database and application backup encryption, key management, secret rotation, incident response and restore access in the deployment phase; none exists in repository configuration today.

## Threat boundaries

Threats considered include branch/customer IDOR, role self-escalation, callback forgery/replay, race-based oversell/over-refund, coupon/points double spend, malicious file content, private media leakage, audit payload over-collection, event replay, job lease theft, and deletion that bypasses legal holds.

The database design reduces impact through typed ownership, uniqueness/idempotency, scope checks, safe payloads and restricted references. It cannot prove deployment IAM, provider signature validation, encryption, backup controls, or regulatory compliance. Resolve OQ-ID, OQ-ORG, OQ-FIN, OQ-CUSTOM, OQ-AUD, OQ-DATA and OQ-OPS decisions before the affected implementation.
