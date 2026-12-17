# Coupon codes schema

CouponCode fields: UUID PK, coupon_id FK, normalized_code or code_digest BYTEA according to code class, optional customer_id, issued_at, optional expires_at, status, generation_batch_id, masked_suffix, issuer actor and source idempotency reference. Unique normalized public code globally; private digest unique under key-version scope. Retired codes are not reused unless an explicit new generation identity is defined.

Normalize case and allowed alphabet before lookup. Generate private codes cryptographically; do not derive from customer/order/phone/sequential IDs. Protect lookup with rate limits, constant-time digest comparison, safe errors that do not reveal code existence, and attempt audit. Customer-specific codes must match authenticated owner.

Retain public code as searchable config; private secret as keyed digest and key-version reference, never recoverable plaintext. Enumeration, sharing, expiry, deactivation and transfer policies remain OQ-MKT-004 and OQ-DATA-001.
