# Audit and retention

Record actor/system, target, branch/resource scope, timestamp, reason, source/idempotency operation, correlation and safe before/after summary for sensitive configuration and balance actions. Owner histories remain authoritative; central Audit supports review and does not become a second points/gift-card ledger.

| Operation | Minimum evidence |
|---|---|
| Campaign publication | Campaign/version, prior/new status, author/publisher, timezone/effective dates and config fingerprint. |
| Promotion version/rule change | Promotion/action/condition/stacking version, changed safe field names, actor/reason and publication time. |
| Coupon issue/deactivation/reversal | Coupon/code ID or masked suffix, customer scope where authorized, source operation, actor/reason/time and linked redemption. |
| Manual segment change | Segment/rule version, customer ref, source/manual reason, actor, effective time and expiry/re-evaluation. |
| Earning/redemption/tier rule change | Version IDs, basis/rate/threshold field changes, currency and approver. |
| Manual points adjustment | Requester/approver, account, integer amount, reason, posted transaction and before/after derived summary. |
| Reward/referral override | Eligibility decision, referral/reward IDs, beneficiary, reason, reviewers and source order state. |
| Gift-card issue/activation/adjustment | Masked card ID, verified payment ref, amount/currency, actor/approver, original transaction and timestamps; never secret code. |

Posted points and gift-card transactions, accepted pricing snapshots and reward/referral outcomes are append-only; corrections use linked compensations. Restrict exports and audit queries. Do not log full private codes, points history payloads, consent text, customer profile data or gift-card secrets.

Exact retention, anonymization/deletion boundaries, legal hold, backups, consent evidence and financial stored-value retention are not set here. OQ-DATA-001, OQ-AUD-001/002 and OQ-OPS-001/002 require owner/legal decision.
