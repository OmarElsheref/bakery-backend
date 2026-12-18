# Canonical lifecycle registry

This registry consolidates lifecycle concepts, not approved state enumerations. Existing phase-specific state diagrams remain the detailed sources. A code/enum does not authorize a transition.

| Aggregate | Initial / normal movement | Terminal or reversal pattern | Actor/evidence and unresolved gate |
|---|---|---|---|
| User/session/verification | Proposed registration, verification, active session and rotation | Revoke, expire, lock, recover | Identity policy and token retention: OQ-ID-001..009. |
| Employee/branch | Invitation, employment, assignment and scope changes | Termination/revocation/archive | Preserve employment and assignment history; OQ-ORG-003/004. |
| Product/configuration | Draft, validate, publish, version changes | Archive/supersede | Published versions immutable; OQ-CAT-001..003. |
| Supplier/PO/receipt | Draft PO revision, submit/approve/commit, partial receipt/inspection | Cancel, close, discrepancy, return | Approval authority and tolerances: OQ-PROC-001/002. |
| Stock/lot/reservation | Receive/inspect, available, reserve, consume/release | Expire, quarantine, waste, transfer/reconcile | Movement ledger drives balance; OQ-INV-001..006. |
| Recipe/production | Draft recipe, review/release, plan/schedule/start/execute/quality | Complete, reject, rework, cancel | Recipe release and production transition authority: OQ-PROD-001..004. |
| Cart/quote/checkout | Active cart, calculated quote, checkout attempts | Expire, convert, abandon/fail | Quote freshness, idempotency and reservation timing: OQ-SALES-001..003. |
| Sales order | Pending, confirmed, in progress, complete per owner policy | Cancel/return/amend with history | Never infer payment/production/fulfillment state from one order enum. |
| Payment/refund/cash | Obligation, attempts, verified transaction/allocation, reconciliation | Void/refund/dispute/adjust via compensating facts | Finance status and external verification: OQ-FIN-001..007. |
| Fulfillment | Slot hold, confirmation, assignment, attempt, handoff/proof | Reschedule, fail, return/reconcile | No direct inventory/production state rewrite: OQ-FUL-001..004. |
| Promotion/coupon/loyalty | Draft/version/publish; reserve/use; earn/redeem | Release/expire/reverse/adjust | Immutable ledger and deterministic eligibility; OQ-MKT-001..005. |
| Custom request/quotation | Brief revision, feasibility, quote draft/issue, exact acceptance | Expire/revise/cancel/supersede | Quote expiry/deposit/cancellation unresolved; OQ-CUSTOM-001..004. |
| Review/content | Draft/revision/moderate/publish; content schedule/publish | Withdraw/archive/rollback by new version | Eligibility, appeal, approvals and overlap unresolved; OQ-ENG-001/OQ-ADM-001. |
| Notification/support | Queue/recipient/delivery/attempt/callback; ticket open/assign/respond/close | Suppress/retry/reconcile/reopen | Consent matrix and support SLA unresolved; OQ-ENG-002/OQ-OPS-001/002. |
| File | Intent, quarantine, scan, clean/private or reject, publish permission | Retention hold, removal/tombstone, physical deletion reconcile | Exact FileVersion clean scan required; type/retention open. |
| Audit/outbox/job | Append event; pending/claim/dispatch/ack; job lease/execute | Retry, unknown outcome, reconcile/replay | Append-only access, event ordering and recovery horizon open. |
| Setting/privacy request | Draft/version/effective setting; verified request review | New rollback version; partial privacy decision/complete | No automatic deletion; OQ-ADM-001/OQ-DATA-001. |

For each implemented lifecycle, Phase 5+ must specify state values, allowed edges, actor permissions, transition preconditions, mandatory timestamps, history row, side effects, idempotency, failure recovery, and reversal. Retain distinct order, payment, production, and fulfillment states.
