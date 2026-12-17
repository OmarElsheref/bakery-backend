# ADR 015: Concurrency-safe coupon reservations

- **Status:** Proposed for owner review
- **Date:** 2026-12-17
- **Scope:** Coupon issuance, temporary checkout use, capacity checks, confirmation, and release
- **Supersedes:** None; complements [ADR 009](009-cart-orders-pricing-architecture.md) and [ADR 011](011-idempotent-financial-processing.md)

## Context

Global and per-customer coupon limits can be oversubscribed by concurrent checkouts. Counting only confirmed orders permits many active checkouts to claim the last use; trusting a cache or client is unsafe. A payment attempt can be delayed or ambiguous. OQ-MKT-001/004 and Sales/Finance/Operations decisions leave limit semantics, TTL, and confirmation timing open.

## Proposed decision

1. A checkout obtains an explicit `CouponReservation` with a unique operation key, customer, coupon/code, quote/version references, state, and expiry.
2. Capacity checks count confirmed uses and currently active reservations at the configured limit grain. Enforce them with a serializable/locked owner transaction and a uniqueness/idempotency guard; retry known serialization conflicts safely.
3. Reservation transitions are conditional and monotonic: active to confirmed, released, or expired exactly once. Terminal transitions cannot be reversed by a retry.
4. Confirm only after the Sales/Finance owner event required by approved checkout policy. A browser redirect is not verified payment. Unknown payment outcomes are reconciled or allowed to expire according to an approved hold policy.
5. Failed/abandoned checkout releases a hold through an idempotent command. A worker may retry expiry; repeat execution has no extra effect.
6. Use one `PromotionRedemption` record for applied promotion use, optionally linked to coupon/code/reservation. Do not add a competing `CouponRedemption` table.
7. Private single-use code values are generated securely and stored as keyed digests with key version and masked suffix; never log plaintext codes.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Check a count then insert without locking | Concurrent requests can both observe the same final use. |
| Reserve only after payment | Allows payment for a quote whose coupon limit has already been consumed. |
| Hold locks across provider calls | A network call cannot safely be included in a local database transaction. |
| Decrement an unversioned counter without ledger | Loses the audit trail needed for retries, release, and recovery. |

## Consequences and gates

The coupon owner needs a well-defined limit key, active-hold TTL, isolation strategy, retry classification, and reconciliation path. Limits per customer/code/campaign, stacking, payment capture timing, cancellation/reuse, and privacy retention need owner decisions. No background worker, lock, table, or integration is implemented here.

## Related

- [Phase 4.10 coupon concurrency](../database/marketing-loyalty/coupon-concurrency.md)
- [Reservations](../database/marketing-loyalty/coupon-reservations.md)
- [Phase 4.8 idempotency](../database/cart-orders-pricing/idempotency-schema.md)
- [ADR 011](011-idempotent-financial-processing.md)
