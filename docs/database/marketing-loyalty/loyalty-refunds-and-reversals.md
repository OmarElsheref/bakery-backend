# Loyalty refund and cancellation effects

Sales cancellation/return and Finance refund remain separate owner facts. Loyalty consumes idempotent typed outcomes and reverses only points tied to original eligible OrderPriceComponents and earning rule version. Before earn, no point reversal; after earn, full/partial refund uses original eligible basis and documented proportional calculation with deterministic integer rounding.

For an order redeemed with points, reverse only refunded eligible allocations and reference original point lots. If points were already spent, handling (negative balance, future offset, no recovery) is unresolved; never charge money or silently edit balance. Restoring expired points is a separate decision. Bonus reversal follows original campaign rule.

Gift-card funded refunds use Phase 4.9 Finance/GiftCard contracts; no points are issued by default. Unique source refund + original earn operation blocks duplicate reversal. OQ-MKT-002/005, OQ-FIN-006/007, OQ-SALES-003 and OQ-CUSTOM decisions remain open.
