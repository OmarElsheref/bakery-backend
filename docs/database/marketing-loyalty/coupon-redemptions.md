# Coupon redemptions — consolidated record

The candidate CouponRedemption is consolidated into PromotionRedemption. Separate rows for one coupon and the same applied promotion could double-count one use and disagree on order, amount or reversal. PromotionRedemption carries nullable Coupon, CouponCode and CouponReservation refs; for coupon-based activation it is the coupon redemption fact and participates in global/customer usage counts.

At order confirmation Marketing rechecks reservation and limits, then records exactly one PromotionRedemption linked to accepted Order, PromotionVersion and Phase 4.8 PriceQuote/OrderPriceComponent. If order commit fails across owners, compensation/reconciliation resolves the reservation; no premature redemption is finalized. Automatic promotion uses the same record without coupon refs.

Cancellation/refund does not automatically restore usage. If policy permits reuse, append reversal linkage/status; preserve original redemption. Fields and uniqueness are in [entity dictionary](entity-dictionary.md) and [coupon concurrency](coupon-concurrency.md). OQ-MKT-001/004 and OQ-SALES-003 remain open.
