# Coupon and Promotion Integration

Marketing owns coupon definitions, eligibility, stacking/priority, limits, redemption and loyalty. Phase 4.8 creates no Marketing schema. For quote calculation Sales submits authenticated customer, branch, channel, line IDs/quantities and eligible subtotal to Marketing's validation/calculation contract. The response carries a stable rule/version reference, eligibility outcome, exact amount/rate and calculation basis. Sales snapshots that result as a quote component and accepted order adjustment.

`CartCouponApplication` retains entered normalized code, cart scope, latest validation/result reference, time and quote; it does not consume limited-use capacity. At order acceptance, Marketing atomically claims or consumes the allowed use via an idempotent operation. If the Sales order transaction fails after claim, an idempotent compensation releases the claim or a recovery process reconciles it. Remote calls do not belong inside an open database transaction.

Expired or changed coupon rules require revalidation and re-acceptance of the new total. Stacking, eligibility and usage timing remain open (OQ-MKT-001/004); loyalty rules OQ-MKT-002/003/005 remain untouched. Trace BR-PRC-001/006, FR-SALES-004, NFR-CONC-001/TX-001/IDEMP-001.
