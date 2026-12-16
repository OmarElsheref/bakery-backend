# Cash management architecture

Finance owns monetary collection and custody facts. A customer payment in cash is recorded once as a verified collection/PaymentTransaction. Cash movement among cashier, register, delivery agent and branch is custody transfer, not another customer receipt. Sales owns the order; Fulfillment owns delivery handoff; each calls Finance through a typed contract. No role receives permission merely from job title or branch membership.

The proposed model is `CashRegister` → `CashSession`, `CashCollection`, immutable `CashMovement`, `CashHandover` and items, `CashReconciliation` and items, and `CashDiscrepancy`. A movement has typed custody endpoints and one explicit reason; avoid an unchecked generic polymorphic source/target. Counts and handover signatures are restricted evidence references.

Expected closing cash is a reproducible calculation: opening float + cash collections + transfers in − handovers/transfers out − authorized cash refunds/outflows ± approved opening adjustments. Reconciliation compares physical count with this expectation and records a discrepancy; it never edits prior movements. Cross-session transfers appear as paired referenced facts or one movement with explicit from/to endpoints, with consistent atomicity and unique operation identity.

Cash-on-delivery/pickup enablement, currency, allowed change, float, custody, reconciliation tolerance, liability, discrepancy approval, refund rules and retention remain OQ-FIN-001/005/007 and OQ-FUL-003. No legal/accounting policy is inferred.
