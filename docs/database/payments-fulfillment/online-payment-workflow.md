# Online payment workflow

**Status: proposed interaction contract.** No gateway is selected and no integration exists.

1. Sales confirms a server-authoritative order amount/currency and requests a typed Finance payment obligation. Finance verifies the order reference and creates or retrieves an idempotent Payment.
2. Finance reserves an operation idempotency key, creates a PaymentAttempt, then commits the local request facts. A provider adapter call occurs after commit; never hold a database lock or transaction during network I/O.
3. The provider response is stored as sanitized attempt outcome. A hosted checkout URL, if returned, is sensitive, short-lived operational data and must not enter ordinary logs. A customer redirect only resumes the UI.
4. A signed server notification or authenticated status lookup is validated and deduplicated. Finance verifies provider account, operation/payment reference, amount, currency, and provider transaction ID before appending a PaymentTransaction.
5. Finance allocates the captured amount to its typed obligation in a transaction, records status history and outbox event, and returns a safe result to Sales. Sales advances its own state only under its rules.
6. If the provider times out, preserve an `unknown/pending_verification` attempt outcome. Query provider status or reconcile before retrying a potentially chargeable operation. Do not assume the timeout means failure.

Provider event and response ordering may differ. Persist source timestamp and receipt timestamp, validate monotonic financial facts where possible, and quarantine contradictions for review. Replaying the same notification must return the prior result. No provider callback may supply an arbitrary order ID and cause a payment to be attached without server-side matching.

Amounts are exact decimal minor units or fixed precision per the future currency decision; never use binary floating-point. This workflow does not decide when authorization or capture occurs (OQ-FIN-004), provider/method selection (OQ-FIN-003), taxes (OQ-FIN-002), or payment expiry (OQ-FIN-006).
