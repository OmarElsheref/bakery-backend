# Fraud prevention

| Threat | Proposed data/transaction control |
|---|---|
| Coupon enumeration/brute force | High entropy private codes, normalized lookup/digest, rate limits, generic errors, attempt telemetry without supplied secret. |
| Restricted coupon sharing | Bind private codes to customer; verify owner on each use; do not expose full code after issue. |
| Duplicate/parallel coupon usage | Scoped idempotency, unique redemption operation, locked coupon/customer scope, reservations counted toward caps. |
| Repeated first-order discount | Query Sales for qualifying completed/non-refunded orders; revalidate at acceptance; no client claim trusted. |
| Duplicate points earning/reversal | Unique source operation + rule version and immutable compensating transaction. |
| Points double spending | Lot-level holds/allocations, deterministic locks, available-point conditional check and idempotency. |
| Unauthorized manual adjustment | Separate request/approval permission, reason, threshold review and no self-approval. |
| Self/duplicate referral | Same-customer check; one primary attribution per program/referred customer; unique beneficiary reward slot. |
| Gift-card enumeration/double-spend | High entropy keyed digest, constant-time lookup, rate limits, atomic balance reservation and one-use source IDs. |
| Unauthorized card activation/adjustment | Verified Finance payment reference, approval and immutable GiftCardTransaction. |
| Duplicate financial compensation | Finance Refund / PaymentTransaction is authoritative; GiftCard/Loyalty compensation references original typed fact and idempotent source. |

Fraud review must use reasoned, least-data signals and human-controlled decisions where policy requires. Do not collect device fingerprints, biometric data, contacts or protected characteristics without an approved necessity, legal basis and retention. Abuse scores and automatic account blocks are not designed here. OQ-MKT-003/004, OQ-FIN-007, OQ-DATA-001 and OQ-AUD-001 remain open.
