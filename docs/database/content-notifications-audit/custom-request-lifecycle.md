# Custom request lifecycle

Proposed state progression: SUBMITTED → UNDER_REVIEW → CLARIFICATION_REQUIRED → UNDER_REVIEW → FEASIBILITY_APPROVED → QUOTED → CUSTOMER_ACCEPTED → AWAITING_REQUIRED_PAYMENT → CONVERTED_TO_ORDER. REJECTED, CANCELLED, and EXPIRED are terminal candidates. Exact transitions and labels are proposed pending owner decisions.

CustomRequestStatusHistory is append-only: request_id, from/to status, actor type and nullable user FK, reason code, safe note, source operation/idempotency reference, occurred_at/recorded_at. Unique source event prevents duplicate history. RESTRICT FKs preserve evidence. The request's workflow_state is a projection updated with its history under optimistic version/row lock. Validate allowed edge, actor permission, branch scope, and required event facts in one local transaction.

Repeated clarification does not reopen or rewrite prior messages/briefs: append a request version and history transition, then request new feasibility as needed. Quotation has its own independent lifecycle; customer acceptance does not by itself settle deposit or confirm an order. Cancellation after order conversion delegates to Sales/Finance/Production owner workflows.

| Transition family | Required evidence |
|---|---|
| Submit / clarify | Authenticated customer owner, validated brief version |
| Review / assign | Employee permission and allowed branch scope |
| Feasibility | Assessment tied to exact brief version and branch |
| Quote | Issued QuotationVersion and validity window |
| Accept | Authenticated customer accepts exact active version |
| Payment / conversion | Finance verified transaction/allocation and Sales idempotent command as required by approved policy |
| Reject / cancel / expire | Authorized actor or deterministic expiry operation, reason, linked downstream effects |

**Trace:** FR-CUSTOM-002/003 PROPOSED, FR-CUSTOM-004 TBD, BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..004, OQ-SALES-003, OQ-FIN-006/007 OPEN.
