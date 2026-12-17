# Loyalty accounts schema

LoyaltyAccount links CustomerProfile to LoyaltyProgram: UUID, customer/program FKs, status, enrollment timestamp, optional current tier projection, optional cached posted/reserved/available/expired/qualifying/lifetime points totals, row version and lifecycle times. Unique customer+program. Account is not cash or liability valuation.

LoyaltyTransaction is authoritative. Cached totals are rebuildable and updated with ledger posting or refreshed consistently; no balance changes without ledger facts. Distinguish spendable from qualifying/lifetime points. Customer reads are owner-scoped; staff access is dynamic RBAC and purpose-limited.

Enrollment, closure, merge, negative balance and retention remain OQ-MKT-002/003/005 and OQ-DATA-001.
