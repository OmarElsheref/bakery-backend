# Open Decisions and Implementation Blockers

> **OPEN/TBD statuses are preserved from source registers.** A bounded proposal is not approval.

| Decision | Existing status | What must be decided before implementation |
| --- | --- | --- |
| OQ-INV-001 reservation timing | OPEN | Cart vs payment attempt vs cash/confirmed order; order/production owner and branch |
| OQ-INV-002 reservation expiry/release | OPEN | Temporary hold duration, confirmed expiry, cancellation and late payment recovery; 15 minutes is illustration only |
| OQ-INV-003 overselling/negative stock | OPEN | Default/no-negative exception authority, permission, reason, scope and audit |
| OQ-INV-004 expiry/waste/adjustment approvals | OPEN | Date boundary/timezone, missing expiry, near-expiry use, quarantine, disposal and variance approval |
| OQ-INV-005 inventory costing | OPEN | MWA/FIFO/standard/specific ID, valuation scope, zero-stock reset, supplier price, freight/tax, returns and waste |
| OQ-INV-006 units/conversions | OPEN | Base UOM, package factors, density approval, quantity scale, rounding and historical conversion |
| OQ-PROC-002 partial/substituted/discrepant receipts | OPEN | Direct receipt exception, over/short tolerance, substitute, rejected/damaged disposition and replacement/credit |
| OQ-PROD-001 ready-made vs made-to-order | OPEN | Per-variant fulfillment behavior, when to reserve ingredients/capacity and hybrid rules |
| OQ-PROD-002 production rework and waste | OPEN | Partial batches, substitutions, yield variance, production waste versus consumption, recipe release |
| OQ-PROD-003/004 scheduling/capacity | OPEN | Production slots, promise date, branch capacity; Phase 4.7 |
| OQ-FIN-001/002 currency/tax | OPEN | Accounting currency, supported ISO currencies, scale, rounding, tax, landed cost/invoice valuation |
| OQ-FIN-003..007 payments/cash/cancel/refund | OPEN | Late-payment recovery, payment/stock consistency, customer refund and supplier credit owners |
| OQ-ORG-003 branch assignment/approvals | OPEN | Who may receive, approve, count, transfer and adjust at each branch |
| OQ-AUD-001/002 audit | OPEN | Retention, immutability, review, evidence and separation-of-duty rules |
| OQ-DATA-001 data retention | OPEN | PII and supplier batch/evidence access, deletion/anonymization and retention |
| OQ-ENG-002 notification channels | OPEN | Alert delivery belongs to future Notifications; Inventory stores alert state only |
| Warehouse and transit ownership | DESIGN BLOCKER | Name central warehouse branch; choose transit owner and physical-vs-virtual policy |
| InventoryItem source subtype | DESIGN BLOCKER | Confirm only Ingredient/ProductVariant or approve concrete Production intermediate subtype |
| Quality states and inspection | PROPOSED | Confirm quantity-level state model, acceptance criteria and quality roles |
| Stock count movement handling | PROPOSED | Freeze grain or reconcile movements at checkpoint/cutoff |
| Reporting/cost currency | OPEN | Denominators, date ranges, branch-local dates, cross-branch currency presentation |
| PostgreSQL/Prisma versions | TECHNICAL GATE | Pin supported GA versions and server minimum; test NULL-safe uniqueness, indexes, constraints, locking |
| Phase 4.7 models | PROPOSED DESIGN EXISTS | See [47-entity recipe/production proposal](../recipes-production/README.md); owner approval, Sales/Finance typed sources and unresolved OQs remain |
| Sales / Finance / Audit | Proposed designs in [Phase 4.8](../cart-orders-pricing/README.md), [Phase 4.9](../payments-fulfillment/README.md), and [Phase 4.11](../content-notifications-audit/README.md) | Final typed FK deployment, authoritative payment/audit contracts and outbox/reconciliation remain future implementation work |
| Phase 3.2 decision source | MISSING FROM REPOSITORY | No standalone docs/decisions record found; do not infer unpublished decisions |

## Implementation blockers

Executable schema is blocked by base-unit/rounding, reservation timing/release, negative-stock authority, quality/expiry, costing/currency, direct receipt exceptions, branch scope, count checkpoint rules, retention, and unpinned database/ORM versions. Cross-domain production/order/Finance FKs cannot be finalized before their schemas. PostgreSQL NULL-safe unique and partial/exclusion constraints need target-version review. No database validation has been performed because no DB/Prisma is configured.

## Recommended order

1. Owner decides OQ-INV-001..006 and OQ-PROC-002; Finance reviews costing/currency.
2. Owner confirms warehouse/transit and InventoryItem source policy with Organization/Product owners.
3. Review the Phase 4.7 recipe/production and Phase 4.8 Sales proposals; complete formal Sales/Finance source contracts and resolve reservation OQs.
4. Pin PostgreSQL/Prisma and validate native types, uniqueness, constraints and transaction approach.
5. Only after explicit approval, plan Phase 5 executable schema/migrations; this phase does not authorize them.
