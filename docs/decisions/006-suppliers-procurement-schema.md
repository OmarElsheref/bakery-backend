# ADR 006: Supplier, Purchasing, Approval, and Receiving Architecture

- **Status:** Proposed for owner review; not accepted.
- **Date:** 2026-12-13
- **Decision owners:** Business owner, Procurement, Organization/Authorization, Inventory, Finance, Quality/Food Safety, Audit.
- **Scope:** Phase 4.5 conceptual and logical database design only.

## Context

The Phase 3.1 business registers define proposed supplier purchasing and goods receipt workflows. Phase 4.1 establishes proposed PostgreSQL/Prisma conventions. Phase 4.2 names `User` and scoped `UserRoleAssignment`; Phase 4.3 names `Branch` and employee branch assignments; Phase 4.4 separates catalog price from inventory and Sales snapshots. The repository does not configure Prisma/PostgreSQL or contain an executable schema. Phase 4.6 has not defined Ingredient, UnitOfMeasure, StockLocation, InventoryLot or StockMovement. No standalone Phase 3.2 decision document was found. OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006 and Finance/audit questions remain open.

## Proposed design decision

1. Keep Supplier, SupplierContact, SupplierAddress, SupplierDocument, SupplierStatusHistory, SupplierIngredient and SupplierPriceHistory as Procurement-owned records with restrictive references and controlled archival. Registration data stays optional; no legal requirement, country-global uniqueness or bank credential is inferred.
2. Separate stable PurchaseOrder identity and PurchaseOrderItem line identity from complete immutable PurchaseOrderRevision/PurchaseOrderRevisionItem snapshots. Snapshot supplier item text, unit/conversion, exact quantity, price/currency/discount/tax/charges and totals. A later supplier-price change never rewrites a submitted or committed order.
3. Represent approval policy as stable `PurchaseApprovalPolicy`, immutable `PurchaseApprovalPolicyVersion`, threshold/permission `PurchaseApprovalStep`, and revision-specific `PurchaseApproval` decision slots. The PO revision pins the policy version at submission. Approval authority comes from Identity's dynamic permission and branch scope; job title is not authority.
4. Separate revision editability, approval decisions, supplier commitment (`committed_at`), receipt progress, PO closure and Finance settlement. Receipt progress is derived from source receipt/inspection/disposition facts; it is not a second mutable PO status. Approval does not send an order or increase stock.
5. Record PO-backed physical deliveries as GoodsReceipt/GoodsReceiptItem and optional GoodsReceiptLot; store immutable QualityInspection attempts and supersession, and preserve each ReceiptDiscrepancy fact. Only final accepted, unit-valid quantity crosses an idempotent contract to Inventory. Direct receipts without PO remain a policy exception, not an implicit null-PO path.
6. Model PurchaseReturn, items and status history separately from rejected-before-posting goods. Inventory owns stock reservations/deductions; Finance owns supplier credit/refund/settlement. Return dispatch is not supplier settlement.
7. Add three entities beyond the requested candidate list: `PurchaseOrderRevisionItem` for immutable line-level terms, `PurchaseApprovalPolicyVersion` to pin authority rules, and `PurchaseReturnStatusHistory` to preserve the return lifecycle.
8. Use exact decimals, UTC effective/event instants, ISO currency codes, UUIDv7 as candidate, snake_case physical names, PascalCase Prisma models, and restrictive FKs consistent with Phase 4.1. Precision, currency scale, conversion and rounding remain undecided.

These points are reviewable proposals, not owner-approved policies. The existing classifications and all OQ statuses remain unchanged.

## Alternatives considered

| Alternative | Reason not selected for this proposal |
| --- | --- |
| Store only one mutable PO header/items | A change after approval would rewrite the terms used for a commitment and break receipt traceability. |
| Put `APPROVED`, `SENT`, receiving, and `SETTLED` into one status enum | These are separate events/owners; cancellation or partial receipts can coexist with open Finance settlement. |
| Store receipt accepted quantities as independent mutable balances | Inspection source and receipt summary could drift; accepted, rejected, pending and outstanding should be derived/reconciled from immutable evidence. |
| Let Procurement write inventory balance or create its own lot ledger | Would duplicate Inventory ownership and permit stock changes without its movement/concurrency controls. |
| Put approval thresholds in code or bind to job titles | Violates dynamic RBAC, branch scope, auditable policy versioning and future business changes. |
| Treat every supplier quotation as a payable amount | Invoice matching, tax, discounts, returns, freight, credit, currency and accounting belong to Finance. |
| Support arbitrary direct receipts by nullable PO link | Could bypass purchasing controls; OQ-PROC-002 requires an explicit exception policy. |

## Consequences

### Benefits

- Preserves who requested, what revision was approved/committed, what physically arrived, what passed inspection, and how exceptions/returns were resolved.
- Allows multiple suppliers and supplier-specific item/package/price history without duplicating Ingredient/UOM catalogues.
- Approval decisions remain explainable against the exact policy version and revision.
- Quantity, inventory, Finance and branch ownership boundaries are explicit; idempotency and concurrency risks are visible before implementation.

### Costs and risks

- Revisions require immutable line snapshots, optimistic locking, and owner-defined amendment semantics.
- Approval policy selection, distinct approver rules, price periods, receipt/inspection aggregation, stock posting and returns have race-sensitive transactions.
- Partial/exclusion indexes, range exclusion constraints, composite ownership FKs and exact unit conversion require PostgreSQL/Prisma compatibility work.
- Most operational values and authority rules remain blocked by OQ decisions and Phase 4.6 model dependencies.

## Review gates and out of scope

Before adoption, resolve/bound OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006 and Finance currency/tax/match/settlement questions; define unit/location/lot/movement contracts in Phase 4.6; approve retention/access policy; pin DB/ORM versions; validate all composite/partial/exclusion constraints and concurrent behavior. This ADR adds no API, service, repository, executable schema, migration, stock movement, payable, supplier payment, upload, or seed data. It does not begin Phase 4.6.

## References

- [Phase 4.5 Suppliers and Procurement design](../database/suppliers-procurement/README.md)
- [Phase 4.1 database standards](../database/README.md)
- [Phase 4.2 Identity and Authorization](../database/identity-authorization/README.md)
- [Phase 4.3 Customers, Employees, and Branches](../database/customers-employees-branches/README.md)
- [Phase 4.4 Products and Customization](../database/products-customization/README.md)
- [Source functional requirements](../business/functional-requirements.md), [business rules](../business/business-rules.md), [workflows](../business/business-workflows.md), [permissions matrix](../business/permissions-matrix.md), and [open questions](../business/open-questions.md)

