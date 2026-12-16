# Pickup verification

`PickupVerification` stores a one-time challenge for a confirmed pickup: fulfillment ID, keyed digest of a high-entropy random code, key/version reference, issue/expiry/consumed/revoked times, attempt counter/limit, channel reference, and issuer/consumer actor. Never store plaintext code, reversible encryption of it, or the code in logs/analytics. Rate-limit retrieval and verification.

Generate a cryptographically secure code and compare keyed digests in constant time. Verification atomically checks expiry, unconsumed state and attempt limit, then consumes once; concurrent replay must fail. Expired or exhausted challenges are revoked and replacement issuance is audited. Do not derive code from order number, phone, timestamp, or sequential ID. Manual identity override requires permission, reason, and audit trail.

Challenge size, expiry, channel, privacy notice and retry threshold remain owner decisions. Customer self-assertion cannot mark pickup complete without valid verification or an authorized recorded exception. OQ-FUL-003, OQ-DATA-001 and OQ-AUD-001/002 apply.
