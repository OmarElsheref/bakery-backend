# Procurement Domain Overview and Existing Project Assessment

> **Status: Proposed design.** Source classifications remain unchanged; no business policy is approved by this document.

## Existing project assessment

- The repository contains the NestJS/TypeScript modular-monolith foundation and existing validation, localized responses, structured logging/security, Swagger/health, and Vitest infrastructure. `package.json` has no Prisma dependency; there is no executable Prisma schema or PostgreSQL connection.
- Phase 4.1 defines proposed data types, naming, relationships, constraints, security, lifecycle, and transaction standards. Phase 4.2 proposes `User`, `UserRoleAssignment`, and Identity security entities. Phase 4.3 proposes `Branch`, employees, and employee branch assignments. Phase 4.4 proposes catalog/SKU/configuration/price entities. All remain documentation-only designs.
- The approved topology is one business with multiple branches. Procurement rows use branch scope where operationally needed, not a tenant/business ID.
- No standalone Phase 3.2 decision document exists in `docs/decisions`; only documented DEC entries and current FR/BR/WF/OQ registers are authoritative.
- Phase 4.6 now documents proposed Ingredient, UnitOfMeasure, StockLocation, InventoryLot, StockBalance and StockMovement targets. Procurement still does not own those models or stock effects; final physical FK/schema approval remains open. See [Phase 4.6](../ingredients-inventory/README.md).

## Ownership boundaries

| Domain | Owns | Procurement references or excludes |
| --- | --- | --- |
| Procurement | Supplier, supplier item and quoted price history; purchase order and immutable revisions; approval decisions; delivery/receipt facts; quality inspection and discrepancy; return request/dispatch facts | References Identity, Branch, and future Ingredient/UOM/StockLocation/InventoryLot by IDs/contracts. |
| Identity and Authorization | User identity, role/permission grants and branch-scoped authorization | Procurement actor IDs point to Phase 4.2 `users.id`; permission checks use `UserRoleAssignment` and approved RBAC policy, not job title. |
| Organization | Branch records, employee lifecycle and employee-to-branch membership | Procurement uses Phase 4.3 `branches.id`; employee membership alone does not grant purchasing authority. |
| Inventory (Phase 4.6) | Stock location, lot, movement ledger, balance projection, reservations, adjustment and available-stock rules | Accepts an idempotent posting of approved, accepted receipt quantity. Procurement does not store stock balances or create independent lots. |
| Ingredients and Units (Phase 4.6) | Ingredient catalogue, base units, compatible units and approved conversions | SupplierIngredient and purchase/receipt lines reference future IDs and keep a commercial/unit conversion snapshot where needed. |
| Finance | Supplier invoice, three-way match policy, tax treatment, accounts payable, credit note, refund, payment and settlement | PO/receipt values are commercial evidence, not a ledger or supplier balance. |
| Audit | Cross-domain review/retention controls | Owning action emits safe business audit facts; domain histories preserve procurement lifecycle evidence without duplicating a generic event store. |
| Analytics | Supplier and purchasing reporting projections | KPIs are calculated from source documents and never authoritative mutable Supplier columns. |
| Notifications / Content | Delivery notices, public/internal content where applicable | No provider, upload, PDF-generation, or notification implementation is in this model. |

## Workflow and state separation

`PurchaseOrder` is a stable identity and branch-scoped operational aggregate. `PurchaseOrderRevision` holds a frozen commercial proposal. `PurchaseApproval` holds approval evidence for the exact submitted revision and policy version. `committed_at` records the supplier commitment; approval alone does not send/commit an order. GoodsReceipt and QualityInspection record physical delivery and inspection. Receipt/posting status is distinct from receiving progress, which is derived from accepted, rejected, pending, and undelivered quantities. Return dispatch is a separate physical event. Finance settlement is external.

This keeps proposed `APPROVED`, `SENT_TO_SUPPLIER`, `PARTIALLY_RECEIVED`, `FULLY_RECEIVED`, and `SETTLED` facts from becoming one ambiguous status. Status vocabularies and transitions remain proposals under OQ-PROC-001/002, OQ-ORG-003, and inventory/finance questions.

## Readiness and blockers

Conceptual/logical design can be reviewed now. Executable schema and integration remain blocked by owner decisions for purchaser/approver roles and thresholds, supplier onboarding/pricing approval, discrepancy and substitution tolerances, direct receipt exceptions, UOM compatibility and conversion precision, costing/landed cost, inventory posting consistency, return reservation behavior, currency/tax/settlement, audit retention, and PostgreSQL/Prisma version support.

**Trace:** FR-PROC-001..004; FR-INV-001..008; BR-INV-001..012; BR-ORG-003; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006, OQ-FIN-001..007, OQ-AUD-001/002.

