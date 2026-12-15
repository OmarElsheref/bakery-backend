# Price Change and Stale Quote Handling

Catalog price/configuration changes, cart edits, branch switching, coupon rule updates, changed fulfillment terms and later-approved tax-policy inputs invalidate the quote fingerprint. Do not update an existing quote amount. Compare accepted quote cart version, Catalog/configuration versions, Marketing result, branch, fulfillment/tax inputs and expiry against current authoritative state at checkout. On mismatch mark the prior quote stale, calculate a new quote and require customer acceptance before any order/payment side effect.

Whether a quote locks its price for any interval is open (OQ-SALES-002). Recommended proposal is a short-lived calculation snapshot without stock/capacity guarantee, followed by atomic reservation revalidation at checkout. If the owner later approves a price lock, define who bears price changes and which coupon/fee/tax inputs are fixed before implementation.

Once order terms are confirmed, Catalog edits never change historical order prices. A customer-requested amendment creates a PriceQuote and OrderRevision; authorization and consent are explicit. Reporting distinguishes original amount and approved revised amount. Trace BR-SALES-004, BR-PRC-005; OQ-SALES-002/003, OQ-FIN-001/002, OQ-MKT-001.
