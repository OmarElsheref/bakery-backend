# ADR 019: Immutable quotation versions and exact acceptance

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** Custom quotation terms, customer acceptance, and conversion timing
- **Supersedes:** None; complements ADR 009 Sales and ADRs 010–013 Finance/Fulfillment

## Context

Custom cake briefs change during clarification and feasibility checks. A mutable quote can silently change price or terms after a customer accepts. Deposits, expiry, cancellation, production release, and refund rules are open under OQ-CUSTOM-001..004 and OQ-FIN/SALES/PROD questions.

## Proposed decision

1. Custom Creations owns stable Quotation identity, immutable issued QuotationVersion terms/items, and exact-version QuotationAcceptance evidence. It is distinct from ordinary Sales PriceQuote.
2. A version pins the exact request and feasibility snapshots, currency, line/total/deposit terms, validity, and terms hash. Changes create a new version; accepted history is not edited.
3. Acceptance requires an authenticated owning customer, current issued unexpired version, matching server-side terms hash, and idempotent operation key.
4. On valid acceptance, recommend one pending/unconfirmed Sales Order through a Sales-owned command, linked uniquely to the acceptance. This pending order is not production authorization.
5. Finance alone records verified payment/deposit transaction and allocations. No custom deposit balance is stored. Production and Inventory reserve capacity/stock only through their own commands after approved conditions.
6. Any post-acceptance commercial change requires a new quotation acceptance and a Sales OrderRevision if the Order exists.
7. Do not claim legal electronic-signature compliance absent counsel review.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Store quote directly as mutable CustomRequest fields | Destroys prior customer terms and mixes brief with offer. |
| Use Sales PriceQuote as custom quotation | Ordinary cart quote has different lifecycle/acceptance semantics. |
| Create custom deposit balance | Duplicates Finance allocations and can diverge. |
| Convert acceptance directly into production | Ignores payment, feasibility, capacity, and owner authorization gates. |

## Consequences and gates

The exact Sales pending-order state, quote expiry, deposit amount/refundability, version revision rules, late payments, currency/tax, and production release need owner decisions. The order timing is a recommendation, not an approved state-machine change. No quote/payment workflow is implemented.

## Related

- [Quotation architecture](../database/content-notifications-audit/quotations-schema.md)
- [Acceptance](../database/content-notifications-audit/quotation-acceptance.md)
- [Deposit and order integration](../database/content-notifications-audit/deposit-and-order-integration.md)
- [OQ-CUSTOM decisions](../database/content-notifications-audit/open-decisions.md)
