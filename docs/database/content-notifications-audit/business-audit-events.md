# Business audit events

AuditEvent is a restricted, append-only record of a business/security action, not an HTTP access log. Proposed fields: UUID PK; occurred_at/recorded_at timestamptz; actor_kind USER/SYSTEM; actor_user_id uuid nullable; action_code; resource_kind and resource_id (typed code plus UUID, intentionally no polymorphic FK); branch_id uuid nullable; outcome; reason_code; safe before_state/after_state jsonb; request_id, correlation_id, source_event_id; policy/version references; schema_version.

Indexes support time, actor/action, branch/action, resource kind/id/time, outcome, and correlation investigations. Json snapshots use a strict allow-list and size bound; prefer scalar deltas and references. Do not copy passwords, session/refresh tokens, API keys, raw payment fields, push tokens, full message text, or private files. Redact or omit PII before persistence.

The domain that knows the business action emits the event in the same local transaction as its sensitive state change where possible. Cross-domain fact is a typed reference/correlation, not shared write access. Failed authorization may be audited without including attack payload. Audit evidence survives ordinary actor/resource archival subject to legal retention.

**Trace:** FR-AN-002 PROPOSED, BR-AUD-001 PROPOSED, NFR-LOG-002 PROPOSED; OQ-AUD-001/002, OQ-DATA-001 OPEN.
