# Audit and retention

Operational history is owned by Finance/Fulfillment/Cash; central audit is a cross-cutting review capability, not a replacement for domain ledgers. Record actor/system, action, target, branch/resource scope, timestamp, reason, source/correlation, and safe before/after summary for sensitive changes. Never log secrets, full webhook payloads, raw card data, plaintext pickup codes, addresses or unrestricted proof documents.

| Audited operation | Minimum evidence in owner history/audit |
|---|---|
| Payment-method or provider-account configuration | Actor, target/version, safe changed field names and before/after values, scope, reason and time; never secret contents. |
| Payment initiation or manual adjustment | Actor/system, Payment/operation ID, amount/currency, source/idempotency reference, reason and approval if applicable. |
| Refund request, approval and execution | Requester/approver/executor identities, original capture, amount/currency, reason, provider attempt/result IDs and times. |
| Dispute resolution and settlement reconciliation | Reviewer, source statement/event digest/reference, discrepancy category, decision/reason, evidence refs and time. |
| Delivery reassignment or manual confirmation | Previous/new agent, actor, branch, reason, assignment/attempt ID, evidence pointer and time. |
| Pickup verification override | Actor, reason, fulfillment, override authority and time; never the plaintext code. |
| Cash collection and handover | Collector, receipt operation, amount/currency, session/custody endpoints, accepting actor, time and discrepancy. |
| Cash register closure and discrepancy resolution | Cashier/counter/reviewer, expected/counted values, reconciliation version, variance, reason and compensating movement/approval. |

Financial transaction, refund, reconciliation and cash-movement facts are append-only; corrections use linked compensating records. Fulfillment status and assignment histories are append-only. Mutable projections can be rebuilt from owner facts. Access and exports require permissions, masking, and audit.

Retention, deletion, anonymization, legal hold, backups and evidence expiry are not assigned fixed periods here. Data minimization and separate retention classes are design requirements; exact schedules need owner/legal review under OQ-DATA-001, OQ-AUD-001/002 and OQ-OPS-001/002. Referential actions should generally RESTRICT deletion of history-bearing parents; no blanket cascade.
