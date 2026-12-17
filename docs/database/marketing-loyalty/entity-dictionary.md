# Phase 4.10 entity dictionary

All 42 rows below are proposed logical entities, not deployed tables. Phase 4.1 naming and type conventions apply: PascalCase model/snake_case table/camelCase fields; UUID PKs with UUIDv7 only as a candidate; TIMESTAMPTZ(6) event instants; DATE/TIME for local scheduling; exact NUMERIC for money and INTEGER for points; explicit currency. Unless noted optional, fields/FKs are NOT NULL. No policy status default is approved; creation uses owner transition. Exact precision, string lengths, UUID generator and retention require owner/platform decisions.

Required owner FKs use RESTRICT. Optional references may SET NULL only where immutable snapshots preserve meaning; never cascade-delete accepted quotes/orders or posted points/gift-card ledgers. Draft-only dependent rows may cascade only before publication. Published versions and ledger facts are immutable; correction uses a successor or compensating transaction. JSONB is limited to bounded validated rule parameters, never arbitrary executable logic.

## Marketing and promotions — 13 entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| MarketingCampaign / marketing_campaigns | Marketing; id UUID, code TEXT, bilingual names/descriptions, objective/type TEXT, starts/ends TIMESTAMPTZ, timezone TEXT, status, optional budget NUMERIC+currency, employee actor refs, timestamps/version. | PK; unique code; end>start; status/effective-time distinction; indexes status+window and responsible employee; archive not delete; OQ-MKT-001/004, OQ-AUD. |
| CampaignPromotion / campaign_promotions | campaign_id/promotion_id/version UUID, association status, display priority, optional effective range, attribution role. | Unique campaign+promotion+version; both parent FKs RESTRICT; prevents duplicate application; index promotion/campaign; historical association retained; FR-MKT-001/002, OQ-MKT-001. |
| CampaignChannel / campaign_channels | campaign_id UUID, channel_type TEXT, optional placement/tracking ID, effective schedule/timestamps, actor. | Unique campaign+channel+placement+version; controlled type; no delivery payload/secret; index channel+window; consent check separate; FR-MKT-001, OQ-ENG-002. |
| Promotion / promotions | code, bilingual labels, category/activation/status, priority, effective range/timezone, usage restriction, draft/current version ref, audit/version. | Unique code; activation distinct from conditions/action; no duplicate via campaigns; status + effective index; referenced history archived; FR-MKT-001/002, OQ-MKT-001/004. |
| PromotionVersion / promotion_versions | promotion_id UUID, version_number INTEGER, publication status, effective range, config fingerprint BYTEA, published_by/time, algorithm/schema version. | Unique promotion+version; non-overlap effective versions; immutable after publish; index promotion+effective range; source for quote/order snapshots; OQ-MKT-001/004, OQ-AUD-001. |
| PromotionCondition / promotion_conditions | version_id UUID, optional parent UUID, node_kind/operator/subject TEXT, typed scalar/list parameters, optional bounded JSONB, sequence. | Parent/version FKs; depth/node limits validated; type/operator CHECK; unique sibling sequence; version/tree index; no executable code; OQ-MKT-001/004. |
| PromotionAction / promotion_actions | version_id UUID, action_type TEXT, sequence, basis TEXT, optional percent NUMERIC, amount/currency, cap, quantity INTEGER, product_variant UUID, multiplier/rule ref, rounding version. | Version FK; type-specific required fields and nonnegative/cap checks; unique sequence; query version+priority; immutable after publish; OQ-MKT-001/002, FIN-001. |
| PromotionProduct / promotion_products | version_id, product_id or variant_id UUID, include/exclude BOOL, sequence. | Catalog typed FKs; exactly target type; unique version+target; exclusion precedence documented; target lookup index; no copied catalog master; OQ-CAT-001/002. |
| PromotionCategory / promotion_categories | version_id/category_id UUID, include/exclude, sequence. | Catalog FK; unique version+category; exclusion precedence; category lookup; semantics snapshot at quote, not duplicated; OQ-CAT-001/003. |
| PromotionBranch / promotion_branches | version_id/branch_id UUID, include/exclude, sequence/effective range. | Branch FK; unique version+branch; quote branch validated; branch lookup index; OQ-ORG-002, OQ-MKT-004. |
| PromotionSegment / promotion_segments | version_id/segment_id UUID, include/exclude, sequence. | Segment FK; unique version+segment; stale membership revalidated; segment lookup index; no consent inference; OQ-MKT-004, DATA-001. |
| PromotionStackingRule / promotion_stacking_rules | version/group refs, compatibility mode, excluded group/version, priority, max count INTEGER, optional cap NUMERIC+currency. | Version and typed group refs; unique ordered pair; no contradictory cycles; check cap/count; compatibility lookup; immutable per version; OQ-MKT-001. |
| PromotionRedemption / promotion_redemptions | promotion/version, optional coupon/code/reservation, customer/order, quote/order price component, campaign attribution, status, operation key, times/reversal ref. | Unique idempotent operation and promotion+order+action; one use record for automatic and coupon-based applications; FK PriceQuote/Order snapshots RESTRICT; usage indexes; append-only, no amount authority; OQ-MKT-001/004, SALES-003. |

## Coupons — 4 retained entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| Coupon / coupons | promotion/version UUID, code type, global/per-customer limits INTEGER, effective range, status, eligibility restrictions, audit. | Promotion FK; positive limits; active window; unique code definition scope; status/window index; configuration only, conditions not duplicated; OQ-MKT-001/004. |
| CouponCode / coupon_codes | coupon UUID, normalized public code or private digest BYTEA/key version, optional customer UUID, issue/expiry, status, batch ref, masked suffix, issuer. | Unique normalized code or digest scope; customer binding; code kind check; lookup/status indexes; secure generation, no plaintext private secret; OQ-MKT-004, DATA-001. |
| CouponReservation / coupon_reservations | coupon/code/customer/CheckoutSession/PriceQuote/PromotionVersion UUIDs, quantity INTEGER, state, key, reserve/expiry/confirm/release timestamps. | Unique operation; positive quantity; typed ownership and status/date checks; partial active indexes; lock against usage limits; expiry transition; OQ-MKT-004, SALES-002, OPS. |
| CouponStatusHistory / coupon_status_history | coupon/code UUID, prior/new status, actor, reason, source operation, occurred/recorded time. | Parent FK RESTRICT; unique source event; timeline index; append-only; code stored masked only; OQ-MKT-004, AUD-001. |

**Consolidation:** Candidate CouponRedemption is not a separate table. Its use is a PromotionRedemption with coupon_id/code_id/reservation_id. This is the only candidate removed; avoid two usage ledgers for one discount.

## Customer segmentation — 3 entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| CustomerSegment / customer_segments | code, bilingual labels, type STATIC/DYNAMIC, active state, rule version UUID, evaluation schedule/time, description. | Unique code; no customer PII; active/type checks; status+schedule index; source rule version retained; OQ-MKT-004, DATA-001. |
| SegmentRule / segment_rules | segment/version UUID, parent/group, subject/operator/type, typed params or bounded JSONB, sequence. | Parent/version FK; bounded tree, typed operator CHECK, unique sibling order; scheduled query indexes; no arbitrary execution/protected trait; OQ-MKT-004, ENG-002. |
| CustomerSegmentMembership / customer_segment_memberships | segment/customer UUID, source, rule version, state, evaluated/effective/removed times, stale flag, optional actor/reason. | Unique current segment+customer; FKs CustomerProfile/Segment; status/time index; updates append history/overrides; membership is not consent; DATA-001/AUD. |

## Loyalty — 12 entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| LoyaltyProgram / loyalty_programs | code, bilingual name, points display name, status/effective dates, enrollment, currency?, rule-version refs and audit. | Unique code; active uniqueness only if one-program rule approved; no tenant; referenced terms version retained; OQ-MKT-002/005, FIN-001. |
| LoyaltyAccount / loyalty_accounts | CustomerProfile/Program UUIDs, status, enrolled_at, optional tier projection, cached INTEGER point totals, version/lifecycle. | Unique customer+program; total is rebuildable from ledger; customer ownership; no mutable balance authority; OQ-MKT-002/005, DATA-001. |
| LoyaltyTransaction / loyalty_transactions | account UUID, kind, signed INTEGER or direction+magnitude, source type/ref, optional Order/Refund/Reward refs, original transaction, rule version, idempotency key, effective/recorded times, actor. | Unique source operation+kind; row-level point constraints; account/order/source indexes; append-only, compensating correction; no financial currency; OQ-MKT-002/003. |
| LoyaltyPointLot / loyalty_point_lots | account/earn transaction UUIDs, original INTEGER quantity, remaining/reserved projection, earned/expires instants, expiry policy version. | Unique earn transaction; quantity nonnegative; expiry index; balance from allocations/transactions; immutable source lot; OQ-MKT-002/005. |
| LoyaltyPointAllocation / loyalty_point_allocations | point_lot and redemption/expiry/reversal transaction UUIDs, quantity INTEGER, allocation time, optional prior allocation. | Same account across refs; unique txn+lot+kind; sum allocations ≤ source transaction/lot; FEFO index; append-only; OQ-MKT-002/005. |
| LoyaltyPointReservation / loyalty_point_reservations | account, checkout/quote/reward refs, INTEGER quantity, status, operation key, reserve/expiry/confirm/release timestamps/version. | Unique operation; positive quantity; partial active index; lot allocations locked; expire/release once; OQ-MKT-002/005, SALES-002. |
| LoyaltyEarningRule / loyalty_earning_rules | program/version, spend basis, points rate INTEGER/ratio, currency, minimum amount, product/category/branch restrictions, multipliers, rounding, dates. | Unique program+version; amounts nonnegative and currency explicit; effective index; immutable after use; OQ-MKT-002/005, FIN-001. |
| LoyaltyRedemptionRule / loyalty_redemption_rules | program/version, minimum/increment INTEGER, points/value rate, currency, max amount/percentage, eligibility targets, rounding, dates. | Unique program+version; positive rates/caps; effective index; accepted rate snapshot; OQ-MKT-001/002/005, FIN-001. |
| LoyaltyTier / loyalty_tiers | program UUID, code, bilingual labels, rank, metric, threshold, period, upgrade/downgrade config, status/dates. | Unique program+code/rank; valid thresholds/period; current-tier partial index; no hardcoded example thresholds; OQ-MKT-005. |
| LoyaltyTierBenefit / loyalty_tier_benefits | tier UUID, benefit type, rule/promotion version ref, multiplier/eligibility, effective dates/version. | Typed benefit reference; unique tier+benefit+version; effective index; cannot duplicate same promotion benefit; OQ-MKT-001/005. |
| LoyaltyTierHistory / loyalty_tier_history | account UUID, previous/new tier, metric snapshot, qualification period/rule version, effective time, reason/source/actor. | Unique account+source transition; account+time index; append-only; current tier is projection; OQ-MKT-005, AUD. |
| LoyaltyAdjustment / loyalty_adjustments | account, type, requested INTEGER points/reason/actor/time, approval status/actor/time, posted transaction ref, idempotency. | Unique source operation; approval actor differs from requester where policy requires; pending index; posted row reconciles exactly one ledger tx; OQ-MKT-003, AUD. |

## Rewards and referrals — 6 entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| Reward / rewards | code, bilingual labels, type, points cost INTEGER, optional Catalog variant/Promotion refs, tier/branch scope, availability/limits/status/version. | Unique code; positive points; Catalog/Promotion FKs; active availability index; no duplicate product; OQ-MKT-005, INV-001. |
| RewardRedemption / reward_redemptions | reward/customer/account, checkout/order, point reservation/transaction refs, config snapshot, state, expiry/confirm/cancel times. | Unique idempotent operation; qty/status checks; pending index; fulfillment and ledger are distinct owner facts; OQ-MKT-002/005. |
| ReferralProgram / referral_programs | code, bilingual name, effective dates, eligibility/event, reward configuration ref, limits/status/version. | Unique code; valid window; active index; conditional proposed capability; OQ-MKT-004, SALES-003. |
| ReferralCode / referral_codes | program/referrer UUID, normalized code, status, issued/expiry times. | Unique normalized code; referrer FK; code lookup; no invasive source tracking; OQ-MKT-004, DATA-001. |
| Referral / referrals | program/code/referrer/referred customer refs, attributed time, qualifying Order ref, state/time, rejection reason/source. | No self-referral; unique referred customer+program attribution candidate; qualifying event unique; customer/qualification indexes; restricted PII; OQ-MKT-004, SALES-003. |
| ReferralReward / referral_rewards | referral/beneficiary UUID, reward type/config snapshot, optional LoyaltyTransaction/CouponCode ref, status/times/reversal. | Unique referral+beneficiary+reward slot; typed issued reward; pending index; correction by reversal; OQ-MKT-003/004, AUD. |

## Gift cards — 4 conditional future entities

| Entity / table | Owner and candidate fields/types | Keys, invariants, indexes, lifecycle, privacy, traceability |
|---|---|---|
| GiftCardProduct / gift_card_products | code, bilingual labels, optional Catalog variant, fixed/configurable denomination NUMERIC, currency, min/max, issue/expiry policy, status. | Unique code; positive amount, min≤max, currency; active index; conditional on legal/finance approval; OQ-FIN-001/002/007. |
| GiftCard / gift_cards | product/issuance/order/verified Payment refs, code_digest BYTEA/key version, masked ID, purchaser/owner refs, original value/currency, status/times. | Unique digest+key version; amount positive; owner/status indexes; no plaintext code; balance derived from ledger; conditional future; DATA-001. |
| GiftCardTransaction / gift_card_transactions | card UUID, kind, direction, positive NUMERIC/currency, Order/PaymentAllocation/Refund refs, original transaction, unique operation, effective/recorded time, actor. | Unique source operation; currency matches card; balance cannot go negative; append-only; source/card indexes; no accounting claim; OQ-FIN-001/002/007. |
| GiftCardReservation / gift_card_reservations | card/checkout/quote refs, amount/currency, status, key and reserve/expiry/confirm/release times/version. | Unique operation; amount positive; card currency match; partial active index; serialized balance check; conditional future; OQ-FIN-003/004, SALES-002. |

## Reused typed references and dependencies

Phase 4.2: User, UserRoleAssignment, UserConsent. Phase 4.3: CustomerProfile, EmployeeProfile, EmployeeBranchAssignment, Branch. Phase 4.4: Product, ProductVariant, Category, BranchProduct. Phase 4.8: Cart, CartItem, PriceQuote, PriceQuoteItem, PriceQuoteComponent, CheckoutSession, Order, OrderItem, OrderRevision, OrderCancellation, OrderReturn, OrderPriceComponent, OrderFinancialSummary view, CartCouponApplication, shared IdempotencyKey and DomainEventOutbox. Phase 4.9: Payment, PaymentTransaction, PaymentAllocation, Refund, StockReservation/Fulfillment when relevant. Owner writes stay with source domain; future FKs/contracts need review. No duplicate customer, pricing, consent, financial or inventory ledger.
