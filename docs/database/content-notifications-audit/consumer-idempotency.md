# Consumer idempotency

ProcessedEvent stores deduplication for an event consumer: UUID PK; consumer_key; event_id; event_schema_version; outcome; processing_started_at/completed_at; source/correlation IDs; optional safe result reference/error code. Unique pair consumer_key and event_id prevents repeated business effect. If event semantics permit multiple schema versions as separate operations, define a stable logical operation key explicitly rather than weakening uniqueness arbitrarily.

Consumer must insert/claim ProcessedEvent and apply its local state change in the same transaction where possible. If duplicate key exists and completed, return the saved safe result; if processing lease expired, recover under compare-and-swap. For effects owned by another domain, issue that owner's idempotent command with a stable operation ID and persist response/reference; do not write its repository directly.

This provides deduplicated processing, not mathematical exactly-once across arbitrary external services. A provider side effect may succeed before consumer acknowledgment; reconcile through the provider's idempotency/query contract. Payload version validation happens before effects. Retention of dedupe records must be at least the event replay/recovery horizon, which remains open.

**Trace:** NFR-IDEMP-001, NFR-TX-001; OQ-OPS-001/002, OQ-DATA-001 OPEN.
