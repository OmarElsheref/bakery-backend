# Promotion schema

Promotion (promotions) is stable rule identity; published configuration is held by PromotionVersion. Candidate fields: id UUID PK; unique promotion_code; bilingual name/description; category; activation_mechanism; priority; enabled/manual state; effective interval/timezone; usage restriction profile; optional draft version pointer; audit timestamps/actors. Activation candidates AUTOMATIC, COUPON_CODE, REWARD, CUSTOMER_SEGMENT and MEMBERSHIP_BENEFIT are distinct from conditions and actions.

A Promotion may exist without a Campaign. CampaignPromotion associates a campaign for display/attribution; it does not own rule content or create another pricing application. Many-to-many campaign association is allowed only with deterministic display/source attribution and duplicate-use prevention.

Disable/archive future eligibility without deleting versions referenced by PriceQuoteComponent or OrderPriceComponent. A promotion never mutates accepted Order or tax/fee components. Promotion code is not a coupon code. OQ-MKT-001/004, OQ-SALES-002 and OQ-FIN-001/002 remain open.
