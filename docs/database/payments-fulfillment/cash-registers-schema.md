# Cash registers schema

`CashRegister` is a branch-scoped physical/logical collection point with ID, stable code/name, location label, supported currency/cash methods only if approved, active state, effective dates and audit fields. Unique active code per branch is a candidate constraint. A register does not itself hold a balance; session/movement ledger evidence does.

`CashSession` records operator and register, opening time/float/count, currency, status (`open`, `closing`, `closed`, `reconciled` candidates), closing time/count, version and authorized exceptions. Permit at most one active session per register only if operating policy requires it; concurrent tills may need separate registers. Opening/closing counts are immutable facts; corrections are adjustment movements with actor/reason.

Branch and employee references use Phase 4.3 `Branch`/EmployeeProfile and branch assignments; permissions come from Identity RBAC. Reconciliation and sign-off require explicit scope. Session closure does not automatically declare reconciliation balanced. Float rules, dual control, cashier concurrency and currencies remain OQ-FIN-005.
