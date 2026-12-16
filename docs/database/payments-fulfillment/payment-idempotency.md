# Payment idempotency

Reuse the shared Phase 4.8 `IdempotencyKey`; do not create another generic key table. Scope a key by actor/system identity, operation, and stable key hash. Save a request fingerprint, processing/complete/failed-safe state, lease/recovery timestamps and typed result reference. Reuse with a different fingerprint is a conflict. Retention must cover the approved client/provider retry and reconciliation horizon (OQ-OPS-001/002, OQ-DATA-001).

There are distinct idempotency boundaries: client-to-Finance obligation/attempt creation, provider operation token, webhook inbox event, allocation/refund command, settlement import, cash collection, and outbox publication. Persist their appropriately scoped identifiers in the owning record or reference the shared key. A client key does not replace a provider idempotency token, and a provider event ID does not make a local refund command idempotent.

On a duplicate request return the prior safe result. On fingerprint mismatch reject. On a crashed/in-flight operation, acquire an expired lease atomically, inspect provider state when the operation could have succeeded, then resume or reconcile. Never retry a charge/refund blindly after an ambiguous timeout. Unique constraints and transaction-level checks remain necessary; idempotency is not a substitute for amount bounds or authorization.
