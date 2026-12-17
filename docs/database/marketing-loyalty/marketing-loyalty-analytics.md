# Marketing and loyalty analytics

All metrics below are candidate definitions over owner facts, not approved accounting/KPI policy. Use half-open time windows, explicit cohort date/status, branch, currency and denominator. No dashboard/API is implemented.

| Metric | Candidate formula / source boundary |
|---|---|
| Campaign-attributed sales | Sum accepted Order totals with qualifying PromotionRedemption attribution to campaign; not proof of incremental sales. |
| Campaign discount cost | Sum accepted discount OrderPriceComponent amounts linked to campaign/version; exclude tax/payment and separately report reversals. |
| Campaign redemption count | Count unique confirmed PromotionRedemption records by campaign/time. |
| Coupon redemption rate | Confirmed coupon-linked PromotionRedemptions ÷ eligible issued/active codes or reservations in cohort; choose denominator and state it. |
| Coupon usage by branch | Count/sum confirmed redemptions by accepted Order branch and currency. |
| Average order value | Sum eligible accepted order merchandise/total basis ÷ eligible completed orders; define tax, delivery, refunds and currency. |
| Repeat purchase rate | Customers with ≥2 eligible completed orders in period ÷ customers with ≥1 eligible completed order. |
| Customer acquisition cost | Attributed approved marketing spend ÷ new eligible customers attributed in window; source spend and attribution are prerequisites. |
| Retention rate | Customers in initial eligible cohort with another qualifying completed order in retention window ÷ eligible initial cohort. |
| Reactivation rate | Dormant customers who make qualifying completed purchase ÷ eligible dormant target cohort; define dormancy window. |
| Active loyalty members | Unique enrolled accounts with approved active definition (e.g. activity/enrollment) at cutoff. |
| Points issued | Sum posted EARN/BONUS integer points, gross and reversals separately. |
| Points redeemed | Sum posted REDEEM transaction magnitudes; exclude reservations. |
| Points expired | Sum posted EXPIRE transaction magnitudes by expiry time. |
| Outstanding points | Posted earned/bonus + credits − redeemed − expired − debits/reversals, grouped by program/status; not an accounting valuation. |
| Reward redemption rate | Confirmed RewardRedemptions ÷ eligible reward selections or available periods, clearly choose denominator. |
| Tier distribution | Count active LoyaltyAccounts by effective tier at cutoff. |
| Referral conversion rate | Qualified referrals ÷ attributed eligible referrals in a stated attribution cohort; avoid registration-only denominator unless approved. |
| Referral reward cost | Sum approved reward snapshot amount/points by beneficiary type; use currency conversion only with approved basis. |
| Gift-card issuance value | Sum verified ISSUE ledger entries for active/issued cards per currency. |
| Gift-card redemption value | Sum posted REDEEM entries per currency; gross, reversals and refund credits separately. |
| Outstanding gift-card balances | Sum issued value plus credits minus redemptions/expiry/debits less active reservations at cutoff per currency. Operational balance is not approved accounting liability. |

Define eligible status, reporting period, event date, attribution window, consent/privacy suppression, reversals, currency conversion and numerator/denominator. Distinguish attributed from incremental revenue; do not claim ROI without reliable cost/causal method. OQ-MKT-001..005, OQ-FIN-001/002, OQ-DATA-001 and FR-AN-001 remain relevant.
