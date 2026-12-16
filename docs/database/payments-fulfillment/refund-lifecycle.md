# Refund lifecycle

Candidate lifecycle: `requested` → `pending_approval` → `approved` → `processing` → `succeeded`, with branches to `rejected`, `cancelled_before_submission`, `failed_retryable`, `unknown_reconciliation_required`, or `partially_succeeded` if provider/policy permits partial execution. A submitted refund cannot be cancelled merely by changing a local status. Successful provider confirmation creates immutable financial evidence; request and status history remain append-only.

Sales/Support may submit an eligibility request linked to a typed cancellation, return, or revision; Finance owns approval, provider execution, and the refund ledger. The order cancellation does not itself issue a refund, and a refund does not reopen or erase a commercial order history. Distinguish provider reversal/void of uncaptured authorization from refund of captured funds.

Every transition records actor/system, timestamp, reason/code, correlation, source and approval evidence. Separate `finance.approve` and `finance.execute` permissions where the approved RBAC policy requires it; apply branch/resource scope and prevent self-approval when separation is adopted. Amount caps and eligibility are owner decisions, not inferred from example flows. See OQ-FIN-006/007 and the [security model](authorization-and-security.md).
