# Purchase Approval Decision Records

> **Status: Proposed approval-instance model.** Approval is tied to one immutable revision and one frozen policy version.

## PurchaseApproval (`purchase_approvals`)

At submission, create one row per required policy step and approval slot. Proposed columns: `id uuid PK`; `purchase_order_revision_id uuid NOT NULL`; `policy_version_id uuid NOT NULL`; `approval_step_id uuid NOT NULL`; `approval_slot integer NOT NULL DEFAULT 1`; `required_permission_code_snapshot varchar(120) NOT NULL`; `branch_id uuid NOT NULL`; optional `assigned_approver_user_id uuid`; `decision_status text NOT NULL DEFAULT PENDING` candidate `PENDING|APPROVED|REJECTED|CANCELLED|SUPERSEDED`; `decided_by_user_id uuid NULL`; `decision_at timestamptz NULL`; `decision_reason text NULL`; `delegated_from_user_id uuid NULL` only if explicit delegation is approved; `created_at timestamptz NOT NULL DEFAULT now()`.

Unique `(purchase_order_revision_id,approval_step_id,approval_slot)` prevents duplicate effective decisions for the same required authority. Composite FKs prove revision, policy version and step belong to the selected submission context. Branch matches the PO; requester/approver and policy scopes are validated in transaction. `decision_status=APPROVED|REJECTED` requires decision actor/time; a PENDING row must not have them. Once decided, row decision is immutable; any correction is a separate audited supersession/correction record if later approved. Restrict deletes. Index `(assigned_approver_user_id,decision_status,created_at)` for inbox, `(branch_id,decision_status,created_at)` for scoped approvals, and `(purchase_order_revision_id,decision_status)` to determine completion.

If a step requires multiple distinct approvers, create separate slots and enforce distinct actors transactionally; a DB uniqueness guard on `(revision_id,step_id,decided_by_user_id)` can prevent one user satisfying multiple slots. Approval row is an operational decision fact; generic audit logs remain cross-cutting and do not replace it. Rejection terminates that revision's review; requester must create a new revision with a reason. Existing approval rows remain attached to the rejected revision.

## Separation of duties and authorization

For every decision, authorize the actor against Phase 4.2 `UserRoleAssignment`/permissions and the order's actual branch. Do not infer approval from job position or supplier relationship. If the versioned step requires requester separation, `decided_by_user_id` must differ from `PurchaseOrder.requesting_user_id`. Optional assignment is a workflow routing hint, not authority by itself. Delegation is excluded until OQ-ORG-004 defines who can delegate and how delegated grants are recorded. A user cannot approve a different branch's PO based on client-supplied branch context.

## Atomic completion

Lock the revision and its pending decision slots, validate all required permissions/separation and unique actor rules, record one immutable decision, then evaluate the full set. Only when every required slot is approved can the revision pass approval; any rejection makes the set rejected. Do not mark the order committed or increment stock. Approval completion and any derived revision summary must commit atomically. Concurrent clicks/retries use the approval ID and expected decision state; a second result returns the recorded decision or a conflict without adding another row.

**Trace:** FR-PROC-002; BR-ORG-003; BR-AUD-001; WF-008; OQ-PROC-001, OQ-ORG-003/004, OQ-ADM-001, OQ-AUD-001/002.

