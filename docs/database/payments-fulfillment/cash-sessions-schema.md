# Cash sessions schema

A session is a bounded custody period for one register/agent/currency. Opening amount, counted closing amount, expected balance, opened/closed by, timestamps, close reason and row version are stored as snapshots/evidence. Never update a closed count to remove a discrepancy. An authorized correction is a new `CashMovement` and reconciliation entry linked to the original session.

Opening requires an active employee/agent assignment and register/branch scope plus `finance.execute`; closing records the count and stops new collections. A session with pending collections/handovers may enter `closing_pending_review`; final allowed transition depends on cash operations policy. Do not mix currencies in one session total. If multi-currency cash is needed, model separate currency balances and FX facts explicitly.

Partial unique active-session index and locking prevent two cashiers from opening the same constrained till concurrently. OQ-FIN-005 determines whether one or multiple sessions per register, handover expectations, count method, denomination detail and supervisor approval.
