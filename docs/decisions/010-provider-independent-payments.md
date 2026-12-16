# ADR 010: Provider-independent payment records

- **Status:** Proposed for owner review; no provider or payment policy is approved by this record
- **Date:** 2026-12-16
- **Scope:** Phase 4.9 payment data boundaries and provider-neutral conceptual schema
- **Supersedes:** None; complements ADR 009 and database standards ADR 002

## Context

Finance owns payment and refund evidence; Sales owns accepted order price and lifecycle. FR-FIN-001 is approved for cash and online support, but provider/method, currency, tax and capture decisions are not final. No payment provider, Prisma schema, PostgreSQL connection or Finance runtime module exists. Binding business state to one gateway would make its callback vocabulary and identifiers the de facto financial model.

## Proposed decision

1. Keep the Finance core provider-neutral: Payment describes a typed collectible obligation; PaymentAttempt describes provider operations; immutable PaymentTransaction describes verified financial events; allocations apply captured/collected funds to the typed obligation.
2. Isolate provider identifiers/capabilities and secret-manager references in PaymentProvider/PaymentProviderAccount and adapter contracts. Provider SDK types, callback payloads and secret values do not cross into Sales or persistent core business contracts.
3. Verify signed events and independently match provider account, operation, transaction, amount, currency and local payment before recording a financial fact. Redirects are not proof.
4. Preserve provider-specific metadata only as bounded, sanitized evidence with an explicit provider version; do not make arbitrary JSON the authority for amount, status, account or order.
5. Select one initial provider after OQ-FIN-003 is answered; build only the capability adapter required. Multi-provider routing is not a launch assumption.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Put provider status/fields directly on Order | Sales would own external financial state and callbacks could mutate commercial lifecycle. |
| Model only one universal enum/JSON payload | Providers differ; opaque fields weaken validation and reconciliation. |
| Build a complete multi-provider router now | Provider choice and launch methods are open; adds unneeded abstraction. |
| Store provider secrets/raw callbacks in account rows | Exposes credentials and sensitive event data; violates least-data handling. |

## Consequences and gates

The model costs an adapter and reconciliation layer, but keeps provider changes localized and separates obligations, attempts, verified transactions and settlement facts. Provider capabilities, signature algorithm/raw-byte requirements, event dedupe, refund semantics, account scope and secret rotation await OQ-FIN-003 and security review. Currency, capture and tax remain OQ-FIN-001/002/004.

## Related

- [Phase 4.9 provider abstraction](../database/payments-fulfillment/provider-abstraction.md)
- [Phase 4.9 payment domain](../database/payments-fulfillment/payment-domain-boundaries.md)
- [Open decisions](../database/payments-fulfillment/open-decisions.md)
- [ADR 009 Sales architecture](009-cart-orders-pricing-architecture.md)
