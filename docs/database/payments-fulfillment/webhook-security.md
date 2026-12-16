# Webhook security

Treat each webhook as untrusted network input. The provider adapter verifies the provider's signature/MAC using a secret-manager reference, over the exact raw bytes and canonicalization required by that provider. Compare signatures in constant time when applicable, constrain timestamp/replay using documented provider semantics, limit body size and content type, and use TLS and ingress rate limits. Never put signing secrets in the database, source control, responses, or logs.

After cryptographic verification, independently match provider account, merchant reference, operation, transaction, amount, currency, and current lifecycle. Deduplicate event IDs within provider account. Enforce unique provider transaction identities at the correct account scope. Unknown, stale, mismatched, duplicate, or out-of-order events follow explicit outcomes; suspicious contradictions are quarantined for staff review.

Store a payload digest and allow-listed metadata. Redact PAN, CVV/CVC, PIN, credentials, tokens, addresses, and personal fields from logs. Do not claim PCI DSS compliance from these controls. Hosted checkout/tokenization is preferred; cardholder data must not pass through or be stored by this application unless a separately approved architecture and compliance assessment authorizes it. See [payment security](payment-security.md).
