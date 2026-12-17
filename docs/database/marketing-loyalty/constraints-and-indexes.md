# Constraints and indexes

Candidate PostgreSQL invariants only. Exact DDL waits for owner decisions and pinned server/Prisma versions. CHECK constraints validate a row; usage caps, balances, allocation totals and overlap across rows need locks/conditional updates, exclusion constraints or a serialized owner transaction.

## Unique and row-level constraints

- Unique campaign_code, promotion_code, PromotionVersion(promotion_id, version_number), coupon normalized public code/private digest+key version.
- Campaign association/channel duplicates disallowed for same scope/version. Effective intervals require end > start; overlapping active PromotionVersions per Promotion may need exclusion/serialized publication.
- Discount percentage within approved range; fixed amount/caps nonnegative and currency present; max >= minimum; action-specific columns and target cardinality consistent.
- Condition tree parent belongs to same version, no self-parent/cycle, bounded depth and node count, typed operator/value compatibility. Validate tree before publication.
- Coupon limits/quantities positive; code owner consistent with customer-specific coupon; one active reservation per idempotent checkout+code; unique confirmed PromotionRedemption operation. Global/per-customer cap is cross-row.
- One LoyaltyAccount per customer+program; unique ledger source operation; point amount integer and nonzero; original transaction same account/program; unique tier rank/code per program; lot/allocation/reservation quantities positive and bounded.
- Referral code unique; reject self-referral; prevent conflicting attribution per program/referred customer; one reward issuance per referral+beneficiary+slot.
- Gift-card code digest unique under key version; original value >0; every transaction/reservation currency matches card; active reservations and posted debits cannot make balance <0.
- Currency compatibility across PriceQuote/OrderPriceComponent, payment/refund and gift-card transactions must be validated using owner contract; no implicit conversion.

## Cross-row invariants and concurrency

Promotion use = accepted PriceQuote/Order component plus one PromotionRedemption. Duplicate associations cannot charge twice. Discount allocation sum equals component amount and cannot exceed eligible line/order basis. These are transaction-level pricing checks, not row CHECKs.

Coupon use count = confirmed PromotionRedemptions + active reservations within scope. Serialize Coupon then customer/code scope and hold; expired reservations cannot confirm. Points available = posted earned/bonus/adjustments − posted redemption/expiry/reversal/debit ± reversals − active reservations. Lock account then FEFO lots and ensure allocations reconcile. Referral reward is unique by source and beneficiary. Gift-card available = immutable signed ledger balance − active holds; lock card before reservation/redemption and enforce nonnegative result.

## Query-driven index candidates

| Query | Index candidate |
|---|---|
| Active campaign/promotion | status + starts_at + ends_at; partial active index where supported |
| Campaign promotion/channel listing | campaign_id + priority/effective_at; promotion_id + effective_at |
| Promotion targets | version_id + target_id unique; target_id + version_id for quote lookup |
| Coupon code lookup/customer usage | normalized_code or digest unique; coupon_id+customer_id; customer_id+status |
| Expiring coupon reservations | status+expires_at partial active; checkout_session_id+coupon_code_id |
| Dynamic segment evaluation/membership | segment_id+status+evaluated_at; customer_profile_id+segment_id unique active |
| Loyalty customer history/account | account_id+effective_at DESC; customer_id+program_id unique |
| Expiring point lots/reservations | account_id+expires_at+id; reservation status+expires_at partial active |
| Pending adjustments / available rewards | approval_status+created_at; status+availability range |
| Referral qualification | program_id+status+attributed_at; referred_customer_id+program_id unique attribution |
| Gift card lookup/expiry holds | digest unique; card_id+status; reservation status+expires_at partial active |
| Marketing analytics | campaign_id+accepted_at, currency+event time; Order branch/date via owner reports |

Indexes must serve documented queries and be measured; do not index arbitrary JSON or every boolean/status.

## PostgreSQL / Prisma-specific notes

Partial unique indexes, date-range exclusion constraints, CHECKs, JSONB, UUIDv7 generation, row-level locking, serializable retries and immutable-ledger permissions/triggers may require custom SQL migrations. Prisma annotations do not express every partial/cross-row rule. Validate UUID defaults against PostgreSQL version; built-in uuidv7() requires PostgreSQL 18+. No migration or SQL has been created.
