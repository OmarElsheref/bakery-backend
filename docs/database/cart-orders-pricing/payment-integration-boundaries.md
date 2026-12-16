# Payment Integration Boundaries

Finance owns provider, payment attempts/events, authorization/capture, online failure/expiry, cash-on-delivery/pickup collection, partial payment if approved, refunds, reconciliation, invoice and accounting facts. Phase 4.8 stores only an order's accepted payable amount/currency and typed Finance reference/projection after contract exists. Do not add provider tables, payment status ledger, card data, refund processing, or invoices.

Order and payment lifecycles remain independent. Commercial events may request Finance actions under approved rules; a client redirect never proves success. Finance verifies provider callback server-to-server, deduplicates it, and emits a verified event/reference. A payment event alone cannot make an order ready or override inventory/production requirements. No raw card number/CVV or equivalent credential is stored.

Cash collection is a Finance-owned event and must not be inferred from an order marked completed. Cancellation/return creates an eligibility request/reference; Finance decides/records void/refund. Provider operations are external and cannot join the Sales database transaction; use idempotency and reconciliation. Trace FR-FIN-001 APPROVED, FR-FIN-002..006, BR-FIN-001/002/003/004/005/006/007, BR-SALES-003; OQ-FIN-001..007.

See the [Phase 4.9 payment schema and workflow](../payments-fulfillment/README.md). It defines proposed Payment, PaymentAttempt, immutable PaymentTransaction, allocation, refund, webhook, settlement and reconciliation contracts. Phase 4.8 continues to own Order and accepted price; this forward reference does not authorize an executable cross-domain FK or payment module.
