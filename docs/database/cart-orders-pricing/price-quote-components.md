# Price Quote Items and Components

`PriceQuoteItem` (`price_quote_items`) snapshots one line for a quote: quote ID, optional source CartItem, stable sequence, Product/Variant/configuration IDs, SKU and bilingual label snapshots, positive quantity, base unit amount, customization amount, pre-discount subtotal, allocated discount/fees/tax, final line amount, currency and Catalog/configuration fingerprint. Store exact decimals; customer display must not query a later Catalog version.

`PriceQuoteComponent` (`price_quote_components`) records each applied price fact: quote ID, optional quote-item ID, category (`BASE_PRICE`, `OPTION`, `PROMOTION`, `COUPON`, `DELIVERY_FEE`, `PACKAGING_FEE`, `SERVICE_FEE`, `TAX`, `MANUAL_ADJUSTMENT` candidates), typed/source reference where available, calculation basis, rate/amount/currency, policy/version reference, allocation method, order sequence and creation time. A CHECK requires exactly one scope: quote-level or line-level. Tax component exists only if Finance defines its source/rule; this table does not compute tax.

Quote rows are immutable. New inputs create a new quote. Index child rows by `(price_quote_id, sequence)`; index source refs only for an actual reconciliation query. Do not persist raw request bodies. Trace BR-PRC-005/006, FR-SALES-005, OQ-CAT-001, OQ-MKT-001, OQ-FIN-001/002.
