# Proposed User Roles

All roles in this document are **PROPOSED**. The owner approved a full Admin Dashboard, but did not approve a fixed role set, permission catalog, reporting line, or employee lifecycle. Use dynamic Role-Based Access Control (RBAC) with granular permissions as the recommended direction; do not create guards or database models during Phase 3.1.

## Role responsibilities

| Role | Proposed responsibility | Default scope recommendation |
| --- | --- | --- |
| Super Admin | Configure business-wide settings, grant/revoke privileged access, oversee branches, and resolve exceptional access issues. | Business-wide; strongly audited; avoid routine use. |
| Admin | Operate the dashboard and coordinate authorized catalog, content, customer, and order administration. | Only explicitly assigned branches/resources; business-wide access requires a separate grant. |
| Branch Manager | Coordinate branch operations, staffing context, local availability, orders, and branch reports. | Assigned branch or branches only. |
| Inventory Manager | Review stock, perform authorized adjustments, reservations, transfers, expiry, and waste processes. | Assigned branch/location; approval may be separated from entry. |
| Purchasing Manager | Manage suppliers, purchase orders, and purchasing history; request receipts/approvals as assigned. | Assigned branch/business purchasing scope. |
| Production Manager | Manage recipes, production plans/batches, yields, consumption, and production oversight. | Assigned branch/production locations. |
| Kitchen Staff | View assigned production instructions and record permitted consumption, output, and waste. | Assigned shift/branch/work area; no cost or financial access by default. |
| Order Manager | Review/accept orders, coordinate preparation, and apply approved order transitions. | Assigned branch orders; no payment/refund authority by default. |
| Delivery Agent | View assigned delivery tasks and update permitted handoff/delivery events. | Own assigned delivery jobs; minimum customer address visibility required to fulfill. |
| Customer Support | View permitted customer/order context and record support interactions. | Customer/order scope; redact payment and sensitive identity fields. |
| Marketing Manager | Manage approved public content, campaigns, offers, and coupon configuration. | Business/branch scope as granted; cannot issue arbitrary loyalty value. |
| Accountant | Reconcile payments/cash, review invoices/expenses and financial reports. | Financial data only as needed; high-risk adjustments require approval/audit. |
| Customer | Manage their own profile, addresses, favorites, cart, orders, and approved loyalty actions. | Own resources only. |

**Guest** is not a persisted role. It describes an unauthenticated visitor who can read public content and products. A guest must not access a persisted cart, checkout, orders, favorites, or loyalty actions (DEC-004/005; FR-ID-005).

## Authorization design recommendations

1. Model permissions as action-resource pairs and grant them to roles dynamically; avoid role-name checks scattered through controllers.
2. Apply default-deny: an unrecognized/missing permission is denied. A valid permission still requires resource ownership or branch scope.
3. For customer data, check ownership on every read and write; knowing an identifier is not authorization.
4. For staff, resolve assigned branch scope server-side. Do not trust a client-supplied branch ID as proof of access.
5. Use least privilege and separate incompatible duties: purchase creation/approval, stock adjustment/reconciliation, refund initiation/approval, and role administration should be separable.
6. Protect financial and access-control permissions with stronger operational controls and complete audit events. Exact step-up authentication and approval thresholds are TBD.
7. Keep audit details minimal and never capture passwords, session secrets, card details, or raw payment credentials.

## Permission naming convention (proposed)

Use lowercase `resource.action`, with a scope condition enforced separately. Examples: `catalog.product.read`, `catalog.product.update`, `inventory.stock.adjust`, `inventory.transfer.approve`, `orders.transition`, `payments.refund.approve`, `roles.permission.assign`, and `reports.finance.read`. Avoid broad wildcard grants such as `*` in ordinary role assignments.

See the [proposed permissions matrix](permissions-matrix.md) for candidate grants and high-risk separations. This proposal is not an implemented authorization policy.
