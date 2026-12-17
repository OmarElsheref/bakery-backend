# ADR 016: Immutable loyalty ledger and point-lot allocation

- **Status:** Proposed for owner review
- **Date:** 2026-12-17
- **Scope:** Loyalty earn, redemption, expiry, refund reversals, reservations, and balance projections
- **Supersedes:** None

## Context

A mutable points balance cannot explain its earning source, expiry, redemption, refund, or adjustment history. Retries can award points twice, and concurrent redemptions can spend the same points. The earning value, eligible spend, rounding, timing, expiry, tiers, adjustments, negative balance, and recovery policies are open under OQ-MKT-002/003/005.

## Proposed decision

1. `LoyaltyTransaction` is an append-only integer-points ledger. Corrections are new compensating transactions referencing the original; posted rows are not edited or deleted.
2. Every earn is tied to a stable source event/operation, program/rule version, and idempotency key. Duplicate source events return the prior result.
3. `LoyaltyPointLot` identifies an earn amount and expiry policy; allocation rows explain redemption/expiry/reversal use. A balance field is only a rebuildable projection.
4. Reservations and lot allocations prevent concurrent overspend. If approved, allocation consumes earliest-expiring eligible lots first; the exact expiry and tie-break policy must be versioned.
5. Refund reversals reference the original earn and Finance refund. If earned points were already spent or expired, apply only a separately approved recovery rule; do not silently rewrite old transactions.
6. Manual changes use a `LoyaltyAdjustment` request/approval record and post through the same ledger. Role scope, dual control, limits, and reason codes require owner approval.
7. Points are not currency or stored value. Any monetary redemption value is calculated and snapshotted by Sales using approved currency/rounding rules.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Directly increment/decrement an account balance | Cannot reproduce or audit individual sources and reversals. |
| Allow negative edits to old ledger rows | Erases the history of the business decision. |
| Use floating point for points | Adds unnecessary fractional ambiguity to a discrete unit. |
| Treat points as a payment balance | Conflates a promotional unit with Finance stored value and settlement. |

## Consequences and gates

Projection rebuild, source-event uniqueness, account/lot concurrency, expiry worker recovery, partial refund allocation, and reconciliation need explicit design. Business owners must determine earning/redemption rates, lifecycle trigger, multipliers, expiry, tier behavior, adjustment authority, refund recovery, and point-to-price conversion before implementation.

## Related

- [Phase 4.10 loyalty transactions](../database/marketing-loyalty/loyalty-transactions-schema.md)
- [Point lots and allocation](../database/marketing-loyalty/loyalty-point-lots.md)
- [Refunds and reversals](../database/marketing-loyalty/loyalty-refunds-and-reversals.md)
- [Phase 4.10 open decisions](../database/marketing-loyalty/open-decisions.md)
