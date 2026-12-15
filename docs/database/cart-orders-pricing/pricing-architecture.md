# Pricing Architecture

## Authority by stage

1. **Catalog inputs:** published Product/Variant, effective ProductPriceHistory, versioned configuration, option adjustment and branch offering. Catalog owns these facts; Sales does not create a second price master.
2. **Eligibility inputs:** Inventory availability, Production feasibility/capacity, Marketing discount result, Fulfillment method/fee/slot, and Finance-approved currency/tax rules come from their owners.
3. **Sales quote:** the server canonicalizes selections, calculates a versioned immutable PriceQuote with item/component rows, then returns it for customer acceptance. Client totals are ignored.
4. **Accepted order:** confirmation copies accepted commercial values into immutable Order/OrderItem/OrderItemOption/OrderAddress/OrderPriceComponent facts. Historical reads never use current Catalog price.
5. **Payment:** Sales supplies payable amount, currency and order reference; Finance owns attempts, capture, refunds and reconciliation. No payment ledger is designed here.

No branch override or EGP-only rule is assumed. Promotions, taxes, loyalty, delivery, packaging and payment charges are separate components and owners. A 15-minute quote TTL is a reviewable example, not an approved price lock and not a stock promise.

Each quote carries customer/cart/version/branch, currency, Catalog and option versions, normalized selections, Marketing result, fulfillment/tax input references if defined, algorithm version, component amounts, expiry and fingerprint. Material input changes create a new quote; accepted quotes are retained unchanged. Trace BR-PRC-001/004/005/006, BR-SALES-002/004, FR-SALES-004/005; OQ-CAT-001/002, OQ-ORG-002, OQ-SALES-002, OQ-MKT-001/004, OQ-FIN-001/002.
