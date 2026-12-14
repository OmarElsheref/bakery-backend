# Open Decisions and Implementation Blockers

> Source OQ statuses below remain unchanged. The recommendations in this design do not approve them.

| ID | Status | Decision/blocker | Owner / impact |
| --- | --- | --- | --- |
| OQ-PROD-001 | OPEN | Ready-made/MTO/hybrid behavior, reservation timing, lead time, branch/option granularity | Catalog, Inventory, Production, Sales; order sources and promises |
| OQ-PROD-002 | OPEN | Recipe release approval/effective dates, open-order pinning, substitutions, partial batches, yield/rework | Production; version/lifecycle/workflow |
| OQ-PROD-003 | OPEN | Manual vs capacity-slot scheduling, shifts, priority, due dates, reschedule policy | Production/Fulfillment; schedule/resource models |
| OQ-PROD-004 | OPEN | Capacity unit, resource bottleneck, utilization, employee/equipment/storage availability | Production/Organization; concurrency and promise |
| OQ-INV-001..003 | OPEN | Reservation timing/expiry, negative stock, adjustment/approval | Inventory/Production; cross-module atomic posting |
| OQ-INV-004 | OPEN | Lot/expiry, quality checks, disposal and state rules | Inventory/qualified quality owner; output eligibility |
| OQ-INV-005 | OPEN | Inventory costing/valuation method | Finance/Inventory; material and output cost |
| OQ-INV-006 | OPEN | UOM dimension, precision, density, conversion and rounding | Inventory/Production; recipe quantities |
| OQ-CAT-001..003; FR-CAT-008 TBD | OPEN/TBD | Configuration compatibility/cardinality, availability, price and historical payload | Catalog/Sales/Production option resolution |
| OQ-SALES-001..003 | OPEN | Accepted order snapshot, cart/checkout revalidation, cancellation/payment state | Sales/Production; typed source FK and cancellation |
| OQ-CUSTOM-001..004 | OPEN | Quote versions, acceptance, expiry, deposits, cancellation and attachment retention | Custom Creations/Production |
| OQ-FUL-001..004 | OPEN | Pickup/delivery, time slots, branch capacity, readiness and reassignment | Fulfillment; promise and order completion |
| OQ-FIN-001..007 | OPEN | Currency, tax, expense evidence, capture/refund/cash/accounting | Finance; cost sources, valuation and margin reports |
| OQ-ORG-003/004 | OPEN | Branch employee assignment and access scope | Organization/Identity; staff allocation |
| OQ-AUD-001/002; OQ-DATA-001 | OPEN | Audit retention/immutability, sensitive data and legal lifecycle | Audit/Legal/Security; records and access |
| OQ-OPS-001/002 | OPEN | Availability, recovery targets and deployment | Operations; implementation/test gates |

## Additional Phase 4.7 design questions (TBD)

| Design ID | Question | Why it blocks implementation |
| --- | --- | --- |
| PPD-001 | Can internal semi-finished items be non-catalog stock identities? | Phase 4.6 InventoryItem currently allows only Ingredient or ProductVariant sources.
| PPD-002 | Which measurement basis defines yield for multi-output recipes? | No universal percent across weight, piece and tray; affects reports/cost allocation.
| PPD-003 | What accepted food-safety template/authority and retention governs quality evidence? | No safe numeric limits or allergen-composition source is defined.
| PPD-004 | Is employee shift/skill/absence data supplied by a future roster system? | Phase 4.3 has membership but no availability schedule; cannot promise full labor capacity.
| PPD-005 | Which cost pool allocation applies to co-products, rejected output and normal/abnormal loss? | Accounting method and Inventory valuation are TBD.
| PPD-006 | Can inventory become sellable before production cost finalization? | Determines preliminary valuation/adjustment and costing state.
| PPD-007 | Which scope owns shelf-life policy and by-product disposition? | RecipeOutput needs a policy reference; no authoritative policy model exists.
| PPD-008 | Does Sales persist an exact configuration/options snapshot and accepted order-line FK target? | Production cannot finalize its typed forward FK or custom instruction minimization.
| PPD-009 | What is the shared-capacity workload unit and overlap calculation policy? | Prevents overselling pooled resources and defines capacity index/locks.
| PPD-010 | What is the approved separation-of-duties policy for author, recipe approver, releaser, inspector and cost adjuster? | Dynamic RBAC supports scopes but business authority thresholds are not approved.

## Implementation blockers

1. Owner review and decisions for OQ-PROD-001..004, OQ-INV-001..006 and relevant Sales/Catalog/Finance/Fulfillment questions.
2. Complete SalesOrderLine, CustomQuoteRevision, finance expense/cost source and employee availability contracts before executable typed FKs or promises.
3. Confirm whether Phase 4.6 InventoryItem needs an owner-reviewed semi-finished subtype extension.
4. Approve food-safety/allergen authority, output shelf-life policy, retention/privacy and controlled quality permissions.
5. Select PostgreSQL and supported GA Prisma versions, validate custom indexes/checks/recursive constraints and transaction model; no executable schema currently exists.
6. Confirm precision, currency, rounding, capacity basis, cost allocation and WIP valuation with owners/accounting.

The missing Phase 3.2 standalone decision document noted in the readiness register remains a documentation gap; this Phase 4.7 proposal does not invent its decisions. Review [traceability](requirements-traceability.md), [readiness register](../database-design-readiness.md) and [ADR 008](../../decisions/008-recipes-production-architecture.md). Stop at Phase 4.7; no Phase 4.8 work is authorized here.
