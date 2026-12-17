# Gift cards schema

GiftCard is a conditional future stored-value instrument: GiftCardProduct/issuance reference, purchasing Order, verified Payment reference, code_digest BYTEA and key version, masked display ID, purchaser and optional owner CustomerProfile, original value/currency, status, issued/activated/expired timestamps and audit. Candidate states PENDING_ACTIVATION, ACTIVE, SUSPENDED, DEPLETED, EXPIRED, CANCELLED.

Generate high-entropy redemption codes and store only keyed digest plus masked reference; no plaintext secret in database, logs or APIs. Activation requires verified Finance PaymentTransaction for full required purchase amount, not browser return. Lookup is rate-limited and constant-time; recovery means invalidate and reissue under audit, not reveal code. Transfer/recipient ownership is explicit and auditable.

Balance is derived from immutable GiftCardTransaction issue/redeem/refund-credit/expire entries, not a mutable field. Enforce same currency, no negative available balance and no activation before payment. Expiry only where legally permitted and policy-approved. Gift card is proposed future scope, not approved behavior.
