# Delivery fee rules

`DeliveryFeeRule` is a versioned, effective-dated Fulfillment input to Sales pricing. Fields may include branch/zone scope, rule priority, fee basis (`fixed` or an explicitly approved threshold-based rule), exact amount/currency, order-value threshold when used, effective range, active state and approver/audit reference. A rule's output becomes a Sales `PriceQuoteComponent` and confirmed order price component; changing a rule never changes an accepted order.

Resolve one applicable rule using an explicit deterministic priority and reject ambiguous ties. Do not stack fixed and threshold rules unless approved. Keep all calculations exact in the order currency and capture the applied rule ID/version plus calculated value. Free-delivery threshold uses the defined eligible subtotal, which remains unresolved; exclusions for tax, discounts, tips or fees must not be guessed.

Distance pricing, surge, coupons, tax on delivery and currency conversion are not included. Fee scope and free threshold require OQ-FUL-002 and Finance/Sales currency-tax decisions OQ-FIN-001/002 and OQ-SALES-001. No fee is charged merely because the order has a delivery address.
