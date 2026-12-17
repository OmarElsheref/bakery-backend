# Membership tiers schema

LoyaltyTier belongs to LoyaltyProgram: stable code, bilingual names, rank, qualification metric, minimum threshold, qualification period, upgrade/downgrade configuration, active interval/state and audit. Unique program+code and program+rank. BRONZE/SILVER/GOLD/PLATINUM are illustrative only.

Separate spendable points from qualifying points/spend. Qualification may use rolling/fixed windows or lifetime spend; owner chooses eligible order status and refund/cancellation treatment. Current tier is projection; immutable LoyaltyTierHistory records decisions. At most one current tier per account is a candidate partial unique index.

No tier is required at launch; OQ-MKT-005 recommendation defers tiers until economics are approved. OQ-MKT-002/005 and OQ-FIN-001 remain open.
