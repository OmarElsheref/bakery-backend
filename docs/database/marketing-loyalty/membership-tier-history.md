# Membership tier history

LoyaltyTierHistory is append-only: account, previous/new tier, qualification metric snapshot, period, rule/tier version, effective time, reason/source operation and actor. Unique account+source transition; current tier is rebuildable.

Scheduled reevaluation and event-driven order/refund changes are idempotent. Upgrade/downgrade begins at explicit boundary; no retroactive changes to points/orders. Manual override requires authority, reason, actor and reevaluation/expiry time.

Tier transitions do not change points or money. OQ-MKT-005 governs launch and metric/window/downgrade; OQ-AUD-001/002 govern audit.
