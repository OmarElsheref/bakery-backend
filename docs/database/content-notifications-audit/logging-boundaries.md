# Operational logging and business audit boundaries

Operational request logging (including the existing Pino request/correlation setup) supports diagnostics: request ID, trace/correlation ID, route template, duration, outcome, and safe error code. It is high-volume, may be sampled, and follows operations log retention. Business AuditEvent is durable evidence for a specific sensitive business decision and must include actor/action/resource/branch/time/reason where applicable. The two stores have different owners, access, retention, and query purpose.

Do not infer an approved business action from a request log. Do not copy audit before/after details into general logs. Redact authorization headers, cookies, passwords, recovery codes, raw tokens, raw payment data, customer message bodies, file content/URLs, and provider secrets. Logs use request correlation IDs already available; do not introduce a second tracking identifier without a distinct use case.

Application errors keep the existing bilingual response contract; localized error text is not audit evidence. A safe stable error/action code may be stored. Logging failure must not silently erase a mandatory audit event; critical transaction should fail or enter a recoverable owner outbox based on explicit policy.

**Trace:** NFR-LOG-002 PROPOSED, BR-AUD-001 PROPOSED; OQ-AUD-001, OQ-OPS-001/002 OPEN.
