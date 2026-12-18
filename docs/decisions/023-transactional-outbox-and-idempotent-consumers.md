# ADR 023: Transactional outbox and idempotent consumers

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** Durable event intent, dispatch attempts, consumer deduplication, and recovery
- **Supersedes:** None; reuses Phase 4.8 DomainEventOutbox and IdempotencyKey proposals

## Context

Content publication, custom order conversion, notifications, privacy workflows, settings, and other owner actions may require asynchronous follow-up. Publishing before database commit loses consistency; retrying a side effect after crash can duplicate it. The repository already proposes DomainEventOutbox and shared IdempotencyKey in Phase 4.8; no broker is installed.

## Proposed decision

1. Reuse the DomainEventOutbox convention and shared IdempotencyKey; do not create another generic OutboxEvent table.
2. The source owner writes its outbox event in the same local transaction as the source state change.
3. Events contain safe versioned facts/typed references only; external dispatch happens after commit.
4. Dispatch is at least once with leases, bounded retries, OutboxDeliveryAttempt, and operator-controlled reconciliation/replay.
5. Each consumer stores a unique ProcessedEvent key and applies local effect atomically where possible. Cross-owner effects call the owning command with stable idempotency reference.
6. Do not claim exactly once across database and external side effects. Unknown outcomes require owner query/reconciliation.
7. Keep background job tracking as operational metadata, separate from a queue implementation.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Direct synchronous side effect before commit | Can succeed while source transaction rolls back. |
| In-process callback only | Process crash after commit loses notification intent. |
| Shared global transaction across providers/modules | External calls and module owners cannot join local ACID transaction. |

## Consequences and gates

Event schema governance, subscriber inventory, lease/retry bounds, idempotency retention, privacy payload review, backup/recovery, and replay permissions remain open under OQ-OPS-001/002, OQ-DATA-001, and OQ-AUD-002. No worker/broker is implemented.

## Related

- [Transactional outbox](../database/content-notifications-audit/transactional-outbox.md)
- [Processing and recovery](../database/content-notifications-audit/outbox-processing-and-recovery.md)
- [Consumer idempotency](../database/content-notifications-audit/consumer-idempotency.md)
- [ADR 009](009-cart-orders-pricing-architecture.md)
