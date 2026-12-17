# Domain events and recovery

Reuse the Phase 4.8 shared IdempotencyKey and DomainEventOutbox convention. Do not create a second general-purpose outbox. Owning module writes its fact and event intent in the same local transaction; external messaging remains future Phase 4.11.

| Candidate event | Owner / publish condition |
|---|---|
| CampaignPublished, PromotionPublished | Marketing after immutable version, publication audit and effective window commit. |
| PromotionApplied | Marketing/Pricing contract records evaluated result; Order accepted component is Sales-owned. Prefer event only for committed accepted use. |
| CouponReserved, CouponRedeemed, CouponReservationReleased | Marketing after reservation/redemption state transition and idempotency operation commit. |
| CustomerSegmentChanged | Marketing after membership projection/history updates for one rule version/evaluation. |
| LoyaltyAccountCreated | Loyalty after authenticated enrollment and account row commit. |
| LoyaltyPointsEarned, LoyaltyPointsReserved, LoyaltyPointsRedeemed, LoyaltyPointsExpired, LoyaltyPointsReversed | Loyalty after matching immutable transaction/allocation and balance projection commit. |
| LoyaltyTierChanged | Loyalty after tier history and current projection commit. |
| RewardRedeemed | Rewards/Loyalty orchestration after points and fulfillment contracts are confirmed and redemption state commits. |
| ReferralQualified, ReferralRewardIssued | Marketing after qualifying Sales event and unique reward issuance commit. |
| GiftCardActivated, GiftCardRedeemed, GiftCardRefunded | Conditional Gift Card owner after verified Finance reference and card transaction/reservation update commit. |

Envelope includes stable event UUID, aggregate ID and sequence, schema version, occurred/recorded UTC times, correlation/causation IDs and safe source reference. Consumers dedupe ID and enforce per-aggregate ordering where needed; gap/stale events trigger owner query/reconciliation. Never publish before commit or include private coupon/gift-card codes, consent data, addresses or raw customer history.

External provider/payment work stays in Phase 4.9 Finance; notification delivery stays Phase 4.11. Cross-owner failures use idempotent commands and compensations: expired holds release once, points/card balances reconcile to immutable ledgers, and uncertain payment outcomes are queried with Finance before replay. OQ-OPS-001/002, OQ-AUD-001/002 remain open.
