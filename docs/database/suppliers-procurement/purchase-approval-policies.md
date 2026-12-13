# Purchase Approval Policies and Versioning

> **Status: Proposed configurable policy model.** No approval amount, required role, or authority is accepted by this document.

## Entities and scope

`PurchaseApprovalPolicy` (`purchase_approval_policies`) is a stable identity with `id uuid PK`, `policy_code varchar(64) UNIQUE`, scope type `BUSINESS|BRANCH`, nullable `branch_id uuid`, `policy_status ACTIVE|ARCHIVED`, and audit timestamps/actor. CHECK requires a branch only for BRANCH scope. A branch is the Phase 4.3 `branches.id`; no tenant/business ID is introduced.

`PurchaseApprovalPolicyVersion` (`purchase_approval_policy_versions`) is an additional necessary entity. It freezes `policy_id`, `version_number`, draft/active/retired status, currency code, effective UTC period, total basis code, requester-separation settings, creator/publisher actor and timestamps. Unique `(policy_id,version_number)` and `(policy_id,id)`; only one effective active version per policy/currency/scope at an instant. Published versions are immutable. Prevent overlapping policy versions with an exclusion constraint or serialized policy lock. Policy code and version remain for history.

`PurchaseApprovalStep` (`purchase_approval_steps`) belongs to one immutable version. Proposed columns: `id uuid PK`, `policy_version_id uuid NOT NULL`, `step_number integer NOT NULL`, `minimum_total numeric(22,6) NOT NULL`, `required_permission_code varchar(120) NOT NULL`, `approvals_required integer NOT NULL DEFAULT 1`, `distinct_approvers_required boolean NOT NULL DEFAULT true`, `requester_may_approve boolean NOT NULL` (explicitly configured; no assumed default), and display/effective metadata. Unique `(policy_version_id,step_number)` and `(policy_version_id,minimum_total)`. Check threshold >= 0, count > 0 and nonblank permission.

Threshold steps are cumulative: all steps whose `minimum_total <= revision.grand_total` apply. This produces deterministic multi-level approval without overlapping amount bands. A selected policy version uses one declared currency and one declared total basis; mixed currency or a different basis cannot be compared without an approved conversion/tax policy. Thresholds and example amounts remain TBD.

## Deterministic policy selection

Candidate selection for one submitted revision:

1. Match exact Branch scope + revision currency + submitted instant; if one unique active branch policy exists, it completely overrides the business-wide fallback.
2. Otherwise select the unique active BUSINESS policy version for that currency/time.
3. Reject ambiguity, missing currency coverage, overlapping effective versions, or an invalid threshold/step set; do not silently merge policies.
4. Select every cumulative step at or below the revision's approved total basis and create one decision slot per required approval.
5. Snapshot the exact policy-version/step IDs, required permission, branch scope and requester-separation setting in PurchaseApproval rows.

Whether branch policy overrides or supplements the business policy, exact amount basis, and currency behavior all require owner decision. The override rule is a bounded recommendation for deterministic review only. If no policy applies, whether approval is not required or submission is blocked is an explicit owner setting; never infer “no approval” from a lookup failure.

## Security and lifecycle

Policy writes require Identity permissions and safe audit. A required permission code refers to Phase 4.2 dynamic RBAC; policy does not bind authority to an employee job title. Actual approver must hold the required permission at the matching business/branch scope when deciding. Cross-branch approval must fail unless the actor has the required approved scope. Separation of duties and requester self-approval are configurable policy facts, still open under OQ-PROC-001/OQ-ORG-003. Changing or archiving a policy creates a new version/state; it does not change submitted revisions' policy snapshots.

**Trace:** FR-PROC-002; BR-ORG-003; BR-AUD-001; WF-008; OQ-PROC-001, OQ-ORG-003/004, OQ-ADM-001, OQ-FIN-001/002, OQ-AUD-001/002.

