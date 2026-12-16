# Domain events and recovery

## Candidate events and ownership

Event names below are proposed contracts, not an enum/table or a broker requirement. The owner writes its fact and outbox intent in the same local transaction; events are delivered only after commit.

| Event | Owner and publishing condition |
|---|---|
| PaymentInitiated / PaymentAuthorized / PaymentCaptured / PaymentFailed / PaymentExpired / PaymentCompleted | Finance after corresponding attempt/verified transaction and Payment history commit; authorization is not collection. |
| RefundRequested / RefundApproved / RefundSucceeded / RefundFailed | Finance after request, decision or verified provider/cash result; no raw evidence in payload. |
| PaymentDisputed | Finance after provider dispute identity and capture match are recorded. |
| SettlementReceived / PaymentReconciled | Finance after unique source batch import or reconciliation resolution is committed. |
| FulfillmentScheduled / FulfillmentRescheduled / FulfillmentReady | Fulfillment after slot/commitment and status history commit; reschedule has old/new typed refs. |
| DeliveryAssigned / DeliveryDispatched / DeliveryCompleted / DeliveryFailed | Fulfillment after assignment/attempt/status commit; payload exposes safe operational IDs/status only. |
| PickupCompleted | Fulfillment after one-use verification or audited override and handoff commit. |
| CashCollected / CashHandedOver / CashReconciled / CashDiscrepancyDetected | Finance after collection, custody transfer, count comparison or discrepancy fact is committed. |

Each event carries stable event ID, aggregate ID/sequence, schema version, occurred/recorded UTC instants, correlation/causation IDs, and safe actor/system reference. Consumers dedupe event ID and enforce per-aggregate order where transitions depend on it. A sequence gap or stale event triggers owner read/reconciliation, not inferred state. Address, pickup code, provider secret, card data and raw webhook payload are never included.

Reuse Phase 4.8's proposed shared `IdempotencyKey` and the owning module's proposed `DomainEventOutbox` convention. Do not add a second general outbox/inbox framework in this phase. Finance, Fulfillment and cash operations own their event facts; typed event envelope includes event ID/version/type, aggregate reference/sequence, occurred/recorded times, correlation/causation, and allow-listed safe payload.

Within each module, commit the business record and outbox publication intent in the same local transaction. A dispatcher publishes after commit, retries with bounded backoff and marks delivery idempotently. Consumers persist/recognize event ID before side effects. Events are notifications of facts; consumers fetch owner-approved detail where appropriate. No broker or distributed deployment is implied.

Provider calls, notifications, cross-module commands and carrier calls are external effects and never occur while holding a database transaction. Use outbox/inbox and idempotent commands plus compensating actions. Recover ambiguous payment/refund outcomes by provider status/reconciliation; recover capacity/stock/production reservations by querying owners and releasing only after confirmed state. Dead letters/manual-review queues retain safe error codes and correlation. OQ-OPS-001/002 govern SLO, retention and recovery targets.
