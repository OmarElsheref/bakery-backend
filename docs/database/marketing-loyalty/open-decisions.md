# Open decisions and design review

Every question below remains **OPEN — OWNER DECISION REQUIRED** in the source register. A design recommendation is not approval.

## Marketing decisions

| ID | Question and design consequence |
|---|---|
| OQ-MKT-001 — Coupon stacking and priority | Determines compatible groups, one-coupon default, application order, cap and quote allocation; affects Pricing snapshots. |
| OQ-MKT-002 — Loyalty earning and redemption | Determines eligible spend, point value, event timing, expiration, reversal, gift-card interactions and ledger semantics. |
| OQ-MKT-003 — Loyalty adjustment authority | Determines requester/approver, reasons, limits, dual approval and whether manual changes are allowed. |
| OQ-MKT-004 — Coupon eligibility and usage limits | Determines branch/product/customer/first-order criteria, global/per-customer caps, reservation timing and reuse policy. |
| OQ-MKT-005 — Loyalty tiers, rewards and expiry | Determines whether tiers launch, threshold windows, benefit/version history and point/reward expiry. |

## Related owner decisions

- **Sales:** OQ-SALES-001/002/003 affect quantities, quote freshness, accepted snapshots, cancellation, refunds and reservation release.
- **Catalog:** OQ-CAT-001..003 affect option eligibility, product/category versioning and target semantics.
- **Finance:** OQ-FIN-001/002/003/004/007 block currency/scale/tax, stored-value accounting/legal review, payment tender, capture and refunds.
- **Organization/Fulfillment:** OQ-ORG-002/004 and OQ-FUL-001/002 govern branch scope, delivery modes/fees and schedule.
- **Engagement/Identity/Privacy:** OQ-ENG-002, OQ-ID-005 and OQ-DATA-001 govern optional consent, unsubscribe, purpose, retention, deletion and protected profile access.
- **Audit/Operations:** OQ-AUD-001/002 and OQ-OPS-001/002 govern history, legal hold, recovery, retries and durable delivery.

## Design review findings

| Review area | Finding | Blocker |
|---|---|---|
| Normalization / source of truth | Reuse PriceQuoteComponent/OrderPriceComponent; one PromotionRedemption usage ledger; separate points and gift-card ledgers. | Accept owner contracts and physical FKs. |
| Promotion version / rule safety | Immutable published versions and bounded typed rules; no arbitrary execution. | Final supported condition/action types and limits need approval. |
| Pricing / discounts / stacking | Pricing owns exact arithmetic, line allocations and accepted snapshots. | OQ-MKT-001, FIN currency/tax and Pricing rounding remain open. |
| Coupon eligibility / concurrency | Reservations count toward caps; locks, unique operations and expiry transitions. | OQ-MKT-001/004 and checkout/payment TTL coordination. |
| Segmentation / consent | Owner facts, bounded rules, stale membership; membership is not consent. | Purpose/legal basis, export, retention and allowed attributes. |
| Loyalty ledger / earning / redemption | Immutable integer points, idempotent sources, lots, FEFO allocation and reservations. | OQ-MKT-002/005 and concurrency test plan. |
| Expiration / refund reversal | Per-lot expiry transaction; reversals reference original earn/redemption. | Negative balances, already-spent/expired points, partial refunds. |
| Tiers / rewards | Tier history and reward fulfillment separate from point ledger; Catalog/Inventory reuse. | Whether tiers/rewards launch and eligibility rules. |
| Referral attribution / reward | Unique primary acquisition and per-beneficiary idempotent issuance; no fingerprinting. | Existing customers, window, fraud review and reversal policy. |
| Gift-card stored value / payment | Conditional future card ledger; reservation prevents overspend; typed Finance tender/refund contract. | Finance/Legal/accounting approval, currency, split tender, expiry and funding. |
| Security / customer / branch scope | Dynamic RBAC, owner checks, private code digests, no secret exposure. | Exact grants, export authority, consent and retention. |
| History / referential integrity | Published versions/ledger facts append-only; restrictive deletion and compensation. | Retention/legal hold and DB immutability controls. |

## Implementation blockers and next gates

Executable schema/behavior is blocked by OQ-MKT-001..005 and relevant OQ-SALES/CAT/FIN/ORG/ENG/DATA/AUD/OPS. Before implementation: approve business rules and campaign budgets; confirm pricing formulas/rounding/currency/tax; settle consent and retention; approve gift-card stored value with Finance/Legal; pin PostgreSQL/Prisma; validate partial/exclusion indexes, rules checks and locking; design concurrency/recovery tests. No Phase 4.11 is started.
