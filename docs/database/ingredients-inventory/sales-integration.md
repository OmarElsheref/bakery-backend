# Sales, Orders and Fulfillment Integration

> **Status: Proposed reservation interface.** Sales' proposed logical schema is in [Phase 4.8](../cart-orders-pricing/README.md); runtime behavior and payment schema remain future work.

Ready-made fulfillment reserves existing ProductVariant InventoryItem quantity and lot allocations. Made-to-order checkout reserves ingredients/production capacity under future policy; it does not reserve nonexistent finished goods. ProductVariant fulfillment classification from Phase 4.4 is a hint/policy input, not proof of available stock. ProductBundle component stock rules remain open.

Cart add/edit does not reserve stock as proposed default. Reservation timing candidates from business workflow: cash confirmation or online payment attempt, with an illustrative 15-minute temporary hold. OQ-INV-001/002 decide. Payment attempt expiry cannot expire a confirmed order reservation; failed/cancelled eligible quantity releases once.

Late payment success after reservation expiry must not auto-confirm the order if stock is no longer available. Retain payment/order facts for Finance reconciliation/refund handling and try a fresh reservation only under an approved recovery path. No payment API or scheduled job is implemented here.

Order cancellation and returns call idempotent reservation release or Inventory return disposition. Customer-returned food is not automatically sellable; quality policy must explicitly authorize re-entry into AVAILABLE. Finished-stock reservation and ingredients already consumed in production cannot both be counted/reserved for one fulfillable unit.

Inventory accepts typed operation references from proposed Sales order/fulfillment records. See the Phase 4.8 [allocation contract](../cart-orders-pricing/inventory-allocation-integration.md) and [reservation timing](../cart-orders-pricing/reservation-timing.md). Do not store payment status or customer order lines in Inventory. Trace: WF-005/006/007/015/017; FR-INV-005; BR-INV-005/006; NFR-IDEMP-001/TX-001/CONC-001; OQ-INV-001/002/003, OQ-PROD-001, OQ-SALES-003, OQ-FIN-003..007.
