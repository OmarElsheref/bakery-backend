# ADR 011: Idempotent financial processing

- **Status:** Proposed for owner review
- **Date:** 2026-12-16
- **Scope:** Payment/refund initiation, provider inbox, settlement import, cash collection and publication recovery
- **Supersedes:** None; reuses Phase 4.8 shared IdempotencyKey and outbox proposal

## Context

Provider calls and webhooks can be duplicated, delayed, reordered, or time out after an external effect may have occurred. Cash collection retries and settlement file re-imports can likewise create duplicate financial records. NFR-IDEMP-001 and NFR-TX-001 require safe replay and atomic publication intent. A database rollback cannot roll back a provider charge.

## Proposed decision

1. Reuse the shared Phase 4.8 IdempotencyKey for application operations; do not create a duplicate general idempotency table.
2. Give each boundary its correct scope: actor+operation+key hash for client commands; provider account+operation token for provider calls; provider account+event identity for webhook inbox; source account+batch/row identity for settlement import; operation key for cash collection; event ID for outbox consumers.
3. Persist request fingerprint and safe result reference. Same key/same request returns the result; same key/different request conflicts.
4. On ambiguous charge/refund outcome, query provider status or reconcile before retry. A lease expiring is not proof the external operation failed.
5. Commit owner state and outbox intent together locally; use durable inbox dedupe and idempotent consumer handling. Cross-domain effects use owner commands and compensation/reconciliation.

## Consequences and gates

The design needs unique indexes, durable operation identity, recovery workers, monitoring and careful retention. Exact idempotency horizons, lease/retry/backoff limits, provider guarantees and operational objectives require OQ-OPS-001/002, OQ-DATA-001 and OQ-FIN-003. Amount/capacity concurrency still requires locks/conditional updates; idempotency alone does not enforce business limits.

## Related

- [Phase 4.8 idempotency and recovery](../database/cart-orders-pricing/idempotency-schema.md)
- [Phase 4.9 idempotency](../database/payments-fulfillment/payment-idempotency.md)
- [Transaction boundaries](../database/payments-fulfillment/transaction-boundaries.md)
- [ADR 009](009-cart-orders-pricing-architecture.md)
