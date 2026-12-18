# Outbox processing and recovery

Dispatcher claims a bounded set of pending event rows using a short transaction, deterministic order, lease owner/expiry, and PostgreSQL row-locking pattern such as SKIP LOCKED only after version validation. It releases the transaction before calling a consumer/provider. On success, record delivery/processed reference; on failure, increment attempt and set next_attempt_at/error code. Expired leases are reclaimable. Replays carry original event ID and schema version.

OutboxDeliveryAttempt stores event ID, consumer/endpoint key, attempt number, lease/correlation IDs, start/end timestamps, outcome, safe error code, next retry, and provider/consumer acknowledgment reference. Unique event/consumer/attempt; no raw exception or payload copy. Reconciliation identifies old pending/unknown events, repeated failures, and local state with missing expected acknowledgement.

Use bounded retries, backoff/jitter, terminal review state, and operator-authorized replay. Replaying an event does not bypass subscriber idempotency or authorization. External provider calls never occur inside a database transaction. A crash after side effect but before acknowledgment causes at-least-once delivery; consumer idempotency is mandatory.

**Trace:** NFR-TX-001, NFR-IDEMP-001, NFR-OPS-002; OQ-OPS-001/002, OQ-AUD-002 OPEN.
