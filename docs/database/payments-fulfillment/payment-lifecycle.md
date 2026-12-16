# Payment lifecycle

**Status: proposed.** A Payment is an obligation to collect an amount for an order purpose. It is not itself proof that money moved. A PaymentTransaction is immutable verified financial evidence; PaymentStatusHistory records the obligation's derived lifecycle.

## Suggested states and transitions

`pending` → `requires_action` (hosted customer action) → `authorized` (only when authorization is a supported, verified event) → `partially_paid` / `paid` after captured or collected allocations. Before a terminal outcome, attempts may produce `failed`, `expired`, `cancelled`, or `voided`. A payment with a confirmed refund remains historically paid and is represented as `partially_refunded` / `refunded`; a dispute is a separate case and may coexist with either. These state names and transitions are provisional until OQ-FIN-003/004/006/007 are decided.

An attempt records a request to initialize, authorize, capture, void, or query provider status. A redirect, browser return, timeout, or client claim cannot transition a payment to paid. Finance validates the authenticated provider result, account, payment reference, amount, currency, and transaction identity. Duplicate or out-of-order notifications are deduplicated and applied idempotently. A verified transaction is appended once; allocation applies it to a typed obligation under a concurrency guard.

## Invariants

- Only verified captured/collected transactions count as paid funds; authorization and provider settlement are not customer collection.
- Payment totals and `PaymentStatusHistory` can be rebuilt from transactions, allocations, refunds, and explicit terminal events. Never edit a historical transaction to “fix” status.
- Failed/expired attempts do not erase a payment obligation. Retrying creates a new attempt against the same obligation unless an owner-approved operation creates another obligation.
- State changes and their history/outbox intent are committed atomically within Finance. External provider calls happen outside that transaction.
- Order status stays owned by Sales. Finance publishes a typed result; Sales independently validates fulfilment/production conditions.

## Open policy

Payment splitting, multiple methods, deposits, authorization windows, capture timing, expiration, cancellation, refund effects, and currency scale are not approved here. See [open decisions](open-decisions.md) and OQ-FIN-001..007.
