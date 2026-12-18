# Background job run tracking

BackgroundJobRun is operational evidence only, not a queue or scheduler. Fields: UUID PK; stable job_type/version; operation_key; state QUEUED/RUNNING/SUCCEEDED/FAILED/RETRY_WAIT/CANCELLED; attempt_count; created/scheduled/started/finished/lease_expiry timestamps; correlation ID; safe error code; owner/resource reference; output summary code. Unique job type/operation key prevents duplicate scheduling. Index by state/next time and expired lease.

Potential jobs include scheduled publication, quotation expiry, notification retries, point/reservation expiry, segment evaluation, file cleanup, retention processing, outbox recovery, and audit reconciliation. Reuse whatever job infrastructure is approved later; do not duplicate a queue implementation or create a hidden work payload store. Job input references source records and is revalidated when run.

Workers claim jobs atomically with lease and attempt bound, perform work outside external-call transactions, then record result. Expired leases can be reclaimed; operation handlers must be idempotent. Safe error metadata excludes PII, secrets, stack traces, message bodies, and file keys. Job history retention is operationally distinct from business audit and open under OQ-OPS-002/OQ-DATA-001. No Redis/BullMQ/worker is installed.

**Trace:** NFR-IDEMP-001, NFR-OPS-002; OQ-OPS-001/002, OQ-DATA-001 OPEN.
