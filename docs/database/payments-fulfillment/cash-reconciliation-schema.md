# Cash reconciliation schema

`CashReconciliation` groups a count of one register/session/agent custody endpoint and currency, with count time, expected amount snapshot, counted amount, difference, counter/reviewer, status and evidence references. `CashReconciliationItem` can hold denomination counts or a line-level movement comparison only if operationally needed; denominations are not required by default. Compare source ledger movement totals with declared handovers and physical count.

Reconciliation is a controlled snapshot. A reviewer resolves differences with an appended `CashDiscrepancy` and authorized adjustment/reversal movements. Never update the expected ledger to equal physical cash. Re-run is a new reconciliation version linked to its predecessor. Separate preparation and approval permissions where policy requires; branch/resource scoping applies.

Expected formula: opening float + customer collections + custody transfers in − transfers out − authorized cash outflows, in the same currency, at the cutoff. Reconciliation cadence, cutoffs, tolerances, evidence and two-person review remain OQ-FIN-005/OQ-AUD-001/002.
