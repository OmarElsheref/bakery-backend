# Payment security

Do not persist raw PAN, CVV/CVC, PIN, magnetic-stripe data, payment credentials or unneeded cardholder data. Hosted checkout/tokenization by the provider is preferred; store opaque provider/customer/payment-method references only where necessary and protect them as sensitive secrets. A provider token is not automatically safe to expose to clients or logs.

Provider secrets and webhook signing keys are stored outside the database in an approved secret manager; database rows contain a secret reference/version, not the value. Restrict account access by environment and least privilege, rotate keys with overlap handling, and audit use. Encrypt sensitive transport and approved at-rest evidence. Sanitize error payloads, URLs and logs; never persist full redirect URLs or query tokens.

Signature verification, replay defense, dedupe, provider-account scoping, exact amount/currency match and safe reconciliation are detailed in [webhook security](webhook-security.md). Use hosted provider UI to keep card data outside the application boundary where possible. This design makes no claim of PCI DSS scope reduction or compliance; formal scope validation and provider/contracts decisions are required before production.
