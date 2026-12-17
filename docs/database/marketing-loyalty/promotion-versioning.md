# Promotion versioning

PromotionVersion is an immutable published configuration snapshot: promotion_id, version_number, status, effective UTC interval, validated fingerprint, publisher and publication timestamp. Draft editing can use a draft version; publishing freezes conditions, actions, targeting and stacking references. Unique Promotion+version and non-overlapping active intervals are candidates; exclusion SQL or serialized publish transaction may be needed.

Phase 4.8 PriceQuoteComponent and OrderPriceComponent retain source promotion/version, action, algorithm version, basis and applied amount. Accepted Order snapshots never recalculate from current rules. New versions affect quotes revalidated after their effective time. Existing carts/coupon reservations revalidate; price change requires customer acceptance. Confirmed orders are unchanged.

Superseding, pausing or cancellation prevents future selection but preserves old row content. Typed references from coupon/reservation/quote/redemption are RESTRICT protected. OQ-MKT-001/004, OQ-SALES-002/003 and OQ-AUD-001 remain open.
