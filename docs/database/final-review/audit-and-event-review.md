# Audit and event architecture review

## Separate purposes

| Record stream | Purpose | Authority |
|---|---|---|
| HTTP/request logs | Timing, request correlation, operational failures | Pino/request context; bounded operational retention. |
| Application logs | Diagnostics | Safe structured log; no secrets or full business payloads. |
| SecurityEvent | Authentication/security detection and decisions | Identity-owned security evidence. |
| Domain status history | Owner lifecycle transition | The domain aggregate's state transition evidence. |
| Business AuditEvent | Sensitive business action/access/reason | Action owner emits minimized event; Audit controls review/export access. |
| Finance/Inventory/Loyalty ledgers | Monetary, physical quantity and point value facts | Their domain owner; immutable/compensating correction. |
| DomainEventOutbox | Committed publication intent | Existing Phase 4.8 convention written with source state. |
| ProcessedEvent/OutboxDeliveryAttempt | Consumer dedupe and dispatch attempts | Reliability metadata tied to outbox event. |
| BackgroundJobRun | Operational run/lease/retry outcome | Job tracking only, not a queue or domain event. |

## Payload and integrity

Audit facts carry actor kind/ID, action, typed resource code/ID, branch where relevant, outcome, reason, occurred/recorded time, correlation and bounded allow-listed delta. Exclude credentials, tokens, raw payment data, complete customer messages, file bytes, object keys and unnecessary PII. Audit correction is a linked new event.

The action owner writes audit/outbox rows in the same local transaction as the action when the accepted policy requires atomic evidence. Event payloads are versioned, minimized, and safe for replay. Consumers use unique consumer/event keys and commit deduplication with the local effect where possible. External effects remain at-least-once and require reconciliation.

Append-only permissions/triggers/archive integrity, event taxonomy, retention, reviewers, alert rules, replay authority and recovery objectives remain open. Application-level append-only alone is not a tamper-proof or compliance guarantee.
