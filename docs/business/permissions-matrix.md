# Proposed Permissions Matrix

This matrix is a design proposal only. It is not enforced by the current application. All role bundles are **PROPOSED**, should be decomposed into reviewed permissions, and must be paired with resource ownership and branch-scope checks. Empty cells mean no default grant; they do not prevent a future explicitly approved exception.

## Permission bundles

| Bundle | Example granular permissions | Guardrails |
| --- | --- | --- |
| `identity.self` | `profile.read.self`, `profile.update.self`, `session.revoke.self` | Customer may act only on their own identity and sessions. |
| `catalog.read` | `catalog.product.read`, `catalog.category.read`, `content.public.read` | Public read exposes only published fields/media. |
| `catalog.manage` | `catalog.product.create/update/publish`, `catalog.option.manage`, `catalog.media.manage` | Publishing and price changes are audited; branch variation policy is TBD. |
| `branch.operate` | `branch.read`, `branch.settings.update`, `employee.assignment.read` | Scoped to assigned branch unless a separate business-wide permission is granted. |
| `inventory.operate` | `inventory.stock.read`, `inventory.movement.create`, `inventory.reservation.read`, `inventory.waste.record` | Branch/location scoped; movement history is append-oriented. |
| `inventory.adjust` | `inventory.stock.adjust`, `inventory.batch.reconcile` | High-risk; require reason and audit; optional second approver is TBD. |
| `inventory.transfer` | `inventory.transfer.create`, `inventory.transfer.dispatch`, `inventory.transfer.receive`, `inventory.transfer.approve` | Source/destination scopes both checked; dispatch and receipt are distinct events. |
| `procurement.operate` | `supplier.read/manage`, `purchase_order.create/read`, `goods_receipt.record` | Receipt quantities reconcile with order; approval separation is recommended. |
| `production.operate` | `recipe.read`, `recipe.version.propose`, `production.order.create`, `production.batch.record` | Recipe release and cost visibility should be separately granted. |
| `orders.operate` | `orders.read.branch`, `orders.transition`, `orders.cancel.request` | Branch scoped; payment status is not implicitly changed by an order transition. |
| `fulfillment.operate` | `delivery.assignment.read`, `delivery.status.update`, `pickup.handoff.record` | Delivery agent sees only assigned jobs and minimum fulfillment data. |
| `customer.support` | `customer.read.support`, `support.case.create/update` | Mask sensitive fields; no password/session/token access. |
| `marketing.manage` | `content.manage`, `promotion.manage`, `coupon.manage` | Define approval and stacking policies before granting broad discount power. |
| `loyalty.operate` | `loyalty.ledger.read`, `loyalty.redeem.customer`, `loyalty.adjust.request` | Customer owns own redemption; staff adjustments require reason/audit and approval policy. |
| `finance.read` | `payments.read`, `invoice.read`, `reports.finance.read`, `expenses.read` | Sensitive finance data; need-to-know scope. |
| `finance.execute` | `payment.refund.request`, `cash.reconcile`, `expense.record` | Initiation does not imply approval. |
| `finance.approve` | `payment.refund.approve`, `expense.approve`, `cash.adjust.approve` | Separate from request/entry where practicable; thresholds TBD. |
| `audit.read` | `audit.business.read`, `audit.access.read` | Restricted, logged, and preferably read-only. |
| `access.admin` | `roles.read`, `roles.permission.assign`, `employee.access.revoke` | Super-admin controlled; changes audited; no self-escalation. |

## Candidate role-to-bundle assignments

| Proposed role | Candidate bundles | Scope and separation notes |
| --- | --- | --- |
| Super Admin | `access.admin`, `audit.read`, selected business-wide administration | Emergency/business-wide access; require MFA/step-up and audit policy before implementation. Avoid routine operations with this account. |
| Admin | `catalog.read`, selected `catalog.manage`, `branch.operate`, `orders.operate`, `customer.support`, `audit.read` (limited) | Branch-bound by default; no automatic payment-refund approval or unrestricted stock adjustment. |
| Branch Manager | `branch.operate`, `orders.operate`, `fulfillment.operate`, selected `inventory.operate`, branch reports | Assigned branches only; financial approval remains separate. |
| Inventory Manager | `inventory.operate`, `inventory.adjust` if granted, `inventory.transfer` | Limit to assigned locations; adjustment approval can be separated from entry. |
| Purchasing Manager | `procurement.operate`, supplier pricing read, selected `inventory.operate` | Purchase order approval/receipt policy TBD; avoid approving own financial commitments by default. |
| Production Manager | `production.operate`, `inventory.operate`, production reports | Assigned production areas; recipe release/cost visibility may require distinct grants. |
| Kitchen Staff | Assigned `production.operate` subset, assigned `inventory.operate` subset | Record work only; no purchasing, finance, role administration, or unrestricted stock adjustment. |
| Order Manager | `orders.operate`, `fulfillment.operate` subset, customer support subset | Branch orders only; no payment capture/refund authority by default. |
| Delivery Agent | Assigned `fulfillment.operate` subset | Own assigned jobs; no catalog, customer profile, or payment access beyond fulfillment needs. |
| Customer Support | `customer.support`, limited `orders.read.branch`/customer-owned lookup | Support-only visibility, masked data, no credential or financial execution permissions. |
| Marketing Manager | `catalog.read`, `marketing.manage`, limited `reports` | Campaign and coupon approval workflow TBD; cannot issue unbounded discounts or points. |
| Accountant | `finance.read`, `finance.execute` selected, finance reports, `audit.read` finance subset | Refund/expense approval is separate from request and cash entry. |
| Customer | `identity.self`, `catalog.read`, customer-owned cart/order/favorites/loyalty permissions | Authenticated and ownership constrained. No administrative branch scope. |
| Guest | `catalog.read` public subset | Unauthenticated and non-persisted; no customer-owned or protected feature permission. |

## Resource and branch decision points

- A branch-scoped grant is the intersection of permission, actor assignment, resource branch, and action. Global resource IDs do not bypass this check.
- Shared product definitions may be readable across branches. Stock, preparation capacity, fulfillment availability, and possibly price require branch context.
- Customer records are owned by the authenticated customer; staff access is purpose-limited and audited.
- Delivery jobs expose only assigned address/contact data needed to fulfill a delivery.
- Payment data is token/reference based. No role may read raw payment card details because the application must not store them.
- Sensitive adjustments, refunds, access grants, and audit-log access require explicit permissions and immutable/append-oriented audit treatment. The exact approval threshold remains open.

## Separation-of-duties candidates

| Operation | Recommended separation | Related question |
| --- | --- | --- |
| Purchase commitment | Requester and approver may be different above a TBD threshold | OQ-ORG-003 |
| Stock adjustment | Recorder and approver may be different for material adjustments | OQ-INV-004 |
| Refund | Initiator and approver separated by amount/risk | OQ-FIN-007 |
| Role change | Assignee cannot grant themselves more privilege | OQ-ORG-004 |
| Recipe/cost change | Recipe author and release approver may be distinct | OQ-PROD-002 |
| Loyalty adjustment | Customer support request and ledger approval separated | OQ-MKT-003 |

Do not implement this matrix until the owner approves role names, branch ownership, permissions, and approval policy.

Phase 4.7 proposes granular recipe, order, schedule, material, batch, quality, cost and report permissions under existing dynamic RBAC. See the [Production authorization and audit boundary](../database/recipes-production/domain-overview.md#authorization-and-audit-boundary). These permission names are candidates only; this does not add roles or approve segregation-of-duties thresholds.
