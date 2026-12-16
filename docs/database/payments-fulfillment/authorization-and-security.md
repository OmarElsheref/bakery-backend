# Authorization and security

Use Phase 4.2 dynamic RBAC permission grants with branch/resource scope. Existing permission vocabulary includes `finance.read`, `finance.execute`, `finance.approve`, `fulfillment.operate`, and `orders.operate`; confirm exact resource and action policy before implementation. EmployeeBranchAssignment is an eligibility fact, not a permission. Do not define static role names or assume every branch employee can see every payment/address.

## Candidate granular permission decomposition

These are action candidates to refine the existing grants, not newly approved names/roles. Any new permission strings must be accepted in the Identity source and permission matrix before implementation.

| Protected action | Existing grant family / candidate action | Scope and control |
|---|---|---|
| Manage payment methods and provider accounts | finance configuration under finance.execute/finance.approve | Business or branch scope; provider secrets remain in secret manager, never returned to users. |
| View payments and provider transactions | finance.read / payments.read / transaction.read | Customer-owned payment or authorized branch/business reports; mask identifiers. |
| Initiate or retry an authorized payment | finance.execute / payment.initiate | Customer-owned obligation or authorized branch action; idempotency and amount bounds. |
| Request refund | finance.execute / payment.refund.request | Link to original capture and cancellation/return case; requester recorded. |
| Approve refund | finance.approve / payment.refund.approve | Separate reviewer where practicable; thresholds remain undecided. |
| Execute refund | finance.execute / payment.refund.execute | Recheck approval and refundable remainder; no blind retry on unknown result. |
| Manage disputes and evidence | finance.execute / dispute.manage | Restricted evidence access and deadline audit; resolution append-only. |
| Import settlements | finance.execute / settlement.import | Provider-account scope and unique source batch. |
| Reconcile payments/settlements | finance.execute / payment.reconcile | Preserve statement evidence; separate review from import if adopted. |
| Manage zones, fees and slots | fulfillment.operate / fulfillment.configuration.manage | Branch-scoped, effective-dated changes; never reprice accepted orders. |
| Manage/assign delivery agents | fulfillment.operate / delivery.agent.manage / delivery.assign | Active employee branch eligibility plus resource scope; one active assignment. |
| Dispatch/confirm delivery and record attempts | fulfillment.operate / delivery.dispatch / delivery.confirm | Assigned job or authorized queue; evidence and reason retained. |
| Verify pickup or record override | fulfillment.operate / pickup.verify / pickup.override | One-use code/rate limit; override needs authority, reason and audit. |
| Collect customer cash | finance.execute / cash.collect | Authorized session/channel; one idempotent customer receipt. |
| Accept cash handover | finance.execute / cash.handover.receive | Validate custody endpoints and item totals; accepting actor recorded. |
| Open/close cash register/session | finance.execute / cash.session.open / cash.session.close | Branch/register scope; close freezes collection window. |
| Reconcile cash | finance.execute / cash.reconcile | Preserve count-vs-expected facts; counter/reviewer separation considered. |
| Approve discrepancy/adjustment | finance.approve / cash.discrepancy.approve | Independent review where practicable; adjustment is a new movement. |
| Export financial data | finance.read / reports.finance.export | Explicit export permission, branch/date/currency scope, masking and audit. |

Customer ownership checks apply to payment and fulfillment resources visible to customers. Staff scope intersects permission, active employment/assignment eligibility, resource branch and requested action. UUIDs, order numbers and provider references are not bearer capabilities.

Require least privilege, deny by default, server-side object checks, audit for sensitive actions and separation of duties where risk/policy requires it. Candidate separation: requester versus refund approver/executor; cash counter versus reconciler; agent assignment versus manual delivery override. These are policy candidates, not approved rules. Admin break-glass actions require a bounded reason, identity and review.

Scope reads by branch/order/customer and redact payment identifiers and PII in reports. Enforce secret-manager access per provider account, key rotation, webhook verification and safe error handling. Cross-domain modules call narrow contracts; never bypass the owner's authorization by direct repository access. OQ-ORG-004, OQ-AUD-001/002 and OQ-FIN/FUL decisions govern final policy.
