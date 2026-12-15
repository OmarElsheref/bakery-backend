# Authorization and Security

Enforce existing dynamic RBAC, default-deny policy and explicit ownership/branch scope. Proposed permission families: `sales.cart.view_own`, `sales.cart.manage_own`, `sales.order.view_own`, `sales.order.view_branch`, `sales.order.create_staff`, `sales.order.confirm`, `sales.order.modify`, `sales.order.change.approve`, `sales.order.cancel`, `sales.order.cancel.approve`, `sales.order.notes.internal.view`, `sales.return.manage`, `sales.return.approve`, `sales.order.financial.view`, `sales.report.view`, `sales.export`. Names are illustrative; define them in approved permission catalog, not static role checks.

Every cart, quote, checkout session, order, order document and return query verifies owner or a matching permission and branch assignment. UUIDs and order numbers are not authorization. Staff-assisted create/modify/approve is audited; separate requester/approver where policy requires. No customer can view internal notes, cost, another user's address, or another branch's order queue. Finance summary fields are separately scoped.

Minimize snapshots and restrict PII columns. Mask address/phone in logs and reports; no payment credential data. Audit sensitive order view/export if policy requires. Operational history and central Audit events are distinct. Apply retention/erasure only after legal/owner policy (OQ-DATA-001, OQ-AUD-001/002). Trace NFR-SEC-001/003/004, NFR-DATA-001, NFR-LOG-002, BR-SALES-001/005.

## Audit evidence

The action owner emits an Audit-domain fact for order creation, quote acceptance, manual adjustment, confirmation, modification, address change, branch-reassignment request, cancellation, return approval, commercial adjustment and sensitive order read/export when policy requires it. Capture actor/system, action, target, branch, timestamp, reason, source operation/correlation and minimal before/after facts. Keep this separate from OrderStatusHistory and operational Pino request logs; never put raw address, note, request body, token or card data in audit metadata. Immutability, review, second approval and retention remain OQ-AUD-001/002 and OQ-DATA-001.
