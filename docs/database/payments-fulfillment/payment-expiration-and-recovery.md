# Payment expiration and recovery

Expiration is a business transition, not deletion. Candidate timestamps include payment due/expiry, attempt timeout, authorization validity, reservation expiry, and retry lease expiry; each has different meaning and must not be collapsed into one `expires_at`. Store UTC instants and preserve provider timestamps; local display follows the owning branch timezone where applicable.

A scheduled recovery worker may find pending/unknown attempts, expired leases, unprocessed verified webhook events, stale slot reservations, and unreconciled settlement batches using indexed status/time queries. It must claim work with a lease or row lock, perform external status checks outside the transaction, then append the result and retry/outbox record atomically. Attempts are bounded and backoff is recorded; terminal/manual-review outcomes stop automated retries.

For timeout after a possible charge, status inquiry and reconciliation precede another charge. For late success after an expired payment, retain the verified financial transaction, quarantine or route it through an owner-approved allocation/refund decision, and do not discard it as stale. Recovery actions carry correlation IDs and safe error codes. Retention and operational recovery targets remain OQ-OPS-001/002; payment expiry and cancellation remain OQ-FIN-006.
