# File access evidence and retention

Candidate FileAccessEvent is consolidated into restricted AuditEvent to avoid a second access-history source. For sensitive file actions, emit an audit event with resource_kind=FILE, resource_id=File UUID, action code, actor, authorization result, attachment context, correlation ID, and timestamp. Do not log bytes, content, full signed URL, token, or storage key. Routine public image reads may be sampled/operationally metered only under an approved privacy/performance policy.

Retention is based on domain purpose: custom reference, supplier document, purchase order, order evidence, review attachment, and support attachment may have different triggers and legal retention needs. A retained FileVersion cannot be removed while any typed relation or legal hold exists. On eligible deletion, record a non-content tombstone and require storage-owner confirmation; failed physical deletion is retried/reconciled without losing audit evidence.

The suggested 90 days after closed custom request is only an example. OQ-CUSTOM-004/OQ-DATA-001 remain open. RetentionPolicy owner rules and DataPrivacyRequest workflows gate deletion/anonymization. No automatic deletion job is designed as executable behavior.

**Trace:** BR-AUD-001 PROPOSED, FR-AN-002 PROPOSED, NFR-LOG-002 PROPOSED; OQ-AUD-001, OQ-DATA-001 OPEN.
