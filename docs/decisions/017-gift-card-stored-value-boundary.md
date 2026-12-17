# ADR 017: Gift card stored-value boundary

- **Status:** Proposed for owner review; conditional future capability
- **Date:** 2026-12-17
- **Scope:** Gift-card product, issuance, balance ledger, reservation, and Finance tender/refund integration
- **Supersedes:** None; complements [ADR 010](010-provider-independent-payments.md), [ADR 011](011-idempotent-financial-processing.md), and [ADR 012](012-immutable-financial-transactions-and-cash-custody.md)

## Context

A paid gift card represents stored value. It is not a coupon, promotional discount, loyalty point, payment provider, or accounting ledger. Issuance, currency, expiry, refund form, split tender, liability, tax, and consumer-law treatment need Finance/Legal review and remain open under OQ-FIN-001/002/003/004/006/007. A stored card balance also needs concurrency controls to prevent overspending.

## Proposed decision

1. Keep gift-card concepts conditional until Finance/Legal explicitly approve product terms, local legal treatment, accounting owner, and launch scope.
2. If approved, Marketing/Loyalty design owns gift-card product/code and an immutable `GiftCardTransaction` operational value ledger. Balance is derived from ledger entries and active reservations; no mutable balance is authoritative.
3. Store redeemable card secrets as keyed digests with key version and masked suffix. Never expose or log plaintext after issuance.
4. Activate a purchased card only from verified Finance payment evidence. Provider attempts/captures/refunds remain Finance-owned; gift-card value does not stand in for provider settlement.
5. Reserve value with serialized balance checks and idempotent state transitions. Confirm only against an accepted Sales order and Finance tender allocation contract. Refunds append linked compensating value only when approved refund rules say so.
6. Keep points, coupon discounts, gift-card value, cash custody, and provider payments in distinct typed units/ledgers. Do not infer accounting entries from the operational balance ledger.
7. Do not introduce multi-currency conversion, split-tender priority, transferability, reload, partial redemption, or expiry behavior without approved policy.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Model the card as a coupon | A coupon changes a price; stored value is a funded tender with a remaining balance. |
| Store one mutable remaining amount | Concurrent redemption and audit/reversal become unsafe. |
| Put card value in loyalty points | Units, eligibility, accounting, and legal treatment differ. |
| Treat issuance as a verified payment | A payment attempt/redirect does not establish captured funds. |

## Consequences and gates

Before design can become implementation, approve legal/product terms, currency/precision, activation timing, expiration, lost-card recovery, transferability, split tender, refund destinations, provider verification, fraud controls, accounting and retention. Define owner transaction and reconciliation boundaries with Sales and Finance. Phase 4.10 documents only the proposed boundary; it does not implement stored value.

## Related

- [Phase 4.10 gift-card payment integration](../database/marketing-loyalty/gift-card-payment-integration.md)
- [Gift-card transactions](../database/marketing-loyalty/gift-card-transactions.md)
- [Phase 4.9 payment domain boundaries](../database/payments-fulfillment/payment-domain-boundaries.md)
- [ADR 010](010-provider-independent-payments.md), [ADR 012](012-immutable-financial-transactions-and-cash-custody.md)
