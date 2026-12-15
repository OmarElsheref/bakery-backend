# Cart Lifecycle

Candidate states: `ACTIVE`, `CHECKOUT_LOCKED`, `CONVERTED`, `ABANDONED`, `EXPIRED`; lock may instead live solely on CheckoutSession. These are not approved enum values.

| Transition | Preconditions and effects |
|---|---|
| create -> ACTIVE | Authenticated customer, explicitly selected branch; no stock reservation |
| ACTIVE -> ACTIVE | Owner mutation with expected version; validate inputs, increment `version`, update activity, invalidate prior quote |
| ACTIVE -> CHECKOUT_LOCKED | Fresh quote accepted and one idempotent checkout claim wins |
| CHECKOUT_LOCKED -> ACTIVE | Safely failed/expired checkout with no committed conversion; retain choices and re-quote |
| CHECKOUT_LOCKED -> CONVERTED | Order commit succeeds; unique cart/session conversion reference is stored |
| ACTIVE -> ABANDONED/EXPIRED | Only after owner approves retention policy; no inventory release is needed |

Use conditional update `WHERE id=? AND version=?`; competing edits do not overwrite silently. Merge only equal variant, canonical options/quantities and approved note-normalization. At checkout, re-price and revalidate even if the displayed quote is recent. Any material Catalog, coupon, branch, fulfillment or tax input change makes the quote stale and requires fresh acceptance. A 15-minute quote TTL is an illustration only; quote validity never guarantees stock/capacity. Cross-domain recovery: [transactions](transaction-boundaries.md), [events](domain-events-and-recovery.md). Trace FR-SALES-001..007; BR-SALES-001/002/004/005; NFR-CONC-001/TX-001/IDEMP-001; OQ-SALES-001..003 and OQ-INV-001/002.
