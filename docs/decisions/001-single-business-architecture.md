# ADR 001: Single Business with Multiple Branches

- **Status:** Accepted business direction; technical consequences recorded for future design.
- **Decision date:** Recorded from the Phase 3.1 project-owner brief; exact calendar approval date was not supplied.
- **Decision owner:** Project owner.
- **Scope:** Business/organization architecture for The Batter Half & Co.

## Context

The product operates one bakery business through multiple branches, serving customers through one customer-facing application and staff through an Admin Dashboard. Branches can have differing inventory and availability. The brief explicitly rejects a multi-tenant SaaS model and forbids tenant IDs, tenant isolation, tenant middleware, and subscription management.

## Decision

Model one business with multiple branches. Branch is an organizational and operational scope within that business. Customer, product, inventory, order, employee, and reporting designs may refer to a branch where relevant, but must not introduce tenant isolation or a tenant lifecycle.

Brand settings may be configurable for the one business. Configurability does not imply a tenant table or multi-brand SaaS.

## Options considered

| Option | Assessment |
| --- | --- |
| Single business with branches | Selected. Directly matches the approved operating model and leaves room for branch-specific stock/availability without tenant complexity. |
| Multi-tenant SaaS | Rejected. Conflicts with the explicit owner decision; adds tenant isolation, data leakage risks, subscription/billing scope, and operational complexity not required by this product. |
| Separate independent branch systems | Rejected. Would fragment shared catalog, customer experience, reporting, inventory transfers, and administration; not requested. |

## Consequences

### Positive

- One customer/business identity and shared administration context.
- Branch-specific stock, preparation capacity, fulfillment, and access can be modeled explicitly.
- No cross-tenant isolation or SaaS subscription subsystem is needed.
- Shared catalog and product definitions remain possible while branch availability is distinct.

### Constraints and risks

- Every staff action needs server-side branch-scope checks where applicable.
- Branch-level price, selection, delivery, and capacity policies remain open decisions.
- Reports need clear aggregation rules so business-wide and branch-specific figures are not confused.
- Data ownership must be reviewed carefully before any schema adds `branchId`; not every record is branch-owned.
- Do not use a generic “tenant” abstraction as an internal synonym for branch.

## Guardrails

1. No `tenantId`, tenant middleware, tenant guard, per-tenant schema, SaaS subscription, or customer-organization isolation.
2. Use `branchId` only where an actual operational resource is branch-scoped and owner rules define it.
3. Keep a single business identity and business-wide configuration. Branch overrides must be explicit and have defined precedence.
4. Staff authorization checks role/permission and branch/resource scope on the server.
5. Multi-branch data access does not imply that every employee is business-wide.

## Open follow-up decisions

Branch selection/fallback (OQ-ORG-001), branch pricing (OQ-ORG-002), employee multi-branch assignments and approvals (OQ-ORG-003), branch-level catalog/inventory policy, and dashboard role workflows (OQ-ADM-001) remain open. This ADR settles only single-business versus multi-tenant topology; it does not silently answer those questions.

## Review trigger

Reopen this ADR only if the project owner changes the approved business operating model. A later request for another branch or configurable branding is not by itself a reason to introduce multi-tenancy.
