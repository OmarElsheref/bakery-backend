# Transaction boundaries

All operations are owner-local unless explicitly coordinated. Never hold a database transaction across provider, notification or cross-module network calls. Commit source fact plus outbox intent atomically; use idempotent commands and compensation between owners.

| Operation | Local atomic work and concurrency guard |
|---|---|
| Publish promotion | Lock Promotion; validate entire condition/action/target/stacking tree and effective interval; freeze version; append audit/outbox. |
| Issue coupon | Generate secure token before insert; insert CouponCode/digest and idempotency result; unique code guard. |
| Reserve coupon | Lock Coupon then Code/customer scope; count confirmed uses+active holds; insert reservation with checkout/quote/version and expiry. |
| Confirm coupon | Lock reservation and usage scope; recheck eligibility/expiry/caps; insert one PromotionRedemption and confirm reservation. |
| Release/expire coupon | Claim active hold, transition once and release count/projection; idempotent worker. |
| Reverse coupon use | Check cancellation/refund policy and original redemption; append reversal/audit, never delete; reuse decision remains open. |
| Evaluate/update segment | Read owner snapshots outside long write transaction; persist versioned result and membership change idempotently; mark stale on source changes. |
| Enroll loyalty account | Authenticate customer, verify program/enrollment, unique customer+program insert and audit. |
| Earn points | Consume completed-order event idempotently; fetch accepted basis; lock account; calculate with pinned rule; append transaction/lot and update projection/outbox. |
| Reserve points | Lock account then FEFO lots; verify available, append reservation+allocations atomically. |
| Redeem points | Confirm accepted order/reward; lock reservation/account/lots; append REDEEM transaction and allocations once. |
| Expire points | Claim due lots; lock account/lots; append EXPIRE and allocations; handle active holds per decided policy. |
| Reverse points | Lock original transaction/account/lots; calculate proportional integer reversal from original basis; append compensating transaction/allocations once. |
| Manual adjustment | Insert request; approval is a separate authorized transaction/actor; posting creates one linked ledger transaction. No self-approval. |
| Change tier | Calculate qualification from owner facts; append TierHistory and atomically update derived current tier; source operation unique. |
| Redeem reward | Reserve points and required product capacity via owner commands; commit redemption and point consume only after accepted workflow; compensate failed cross-owner steps. |
| Qualify referral | Consume qualifying Sales order event once; verify eligibility/self-referral/conflict; lock referral; mark qualified. |
| Issue referral reward | Unique referral+beneficiary slot; create loyalty or coupon owner record through typed command; idempotent result. |
| Activate gift card | Verify typed Finance payment success before local transaction; lock pending card; append ISSUE ledger transaction, activate card and outbox atomically. |
| Reserve gift value | Lock card; compute posted balance less holds; create amount/currency reservation conditionally and idempotently. |
| Redeem/refund gift value | Lock card and reservation; append REDEEM or REFUND_CREDIT transaction; validate source/currency/nonnegative balance and update projection once. |

Use deterministic lock order, unique operation references, optimistic versions and bounded retries for safe local conflicts. Unknown payment/refund outcomes are queried through Phase 4.9 Finance before retry. Cross-domain order transaction and Marketing/Loyalty may require a saga with outbox/inbox; no distributed ACID is implied. OQ-OPS-001/002 and owner OQs block implementation values.
