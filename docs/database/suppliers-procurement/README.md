# Suppliers and Procurement Database Design — Phase 4.5

> **Status: Proposed conceptual/logical design for owner review.** This directory contains documentation only. It does not create APIs, executable Prisma schema, migrations, database tables, seed records, inventory behavior, or financial behavior.

## Scope and dependencies

This phase designs supplier records and procurement commitments, immutable purchase revisions, configurable approval policies, receipt/inspection/discrepancy history, and supplier returns. It follows [Phase 4.1 standards](../README.md), reuses `User` and scoped `UserRoleAssignment` from [Phase 4.2](../identity-authorization/README.md), actual `Branch` from [Phase 4.3](../customers-employees-branches/README.md), and the product-specific standards from [Phase 4.4](../products-customization/README.md). PostgreSQL and Prisma are still not configured in this repository.

Phase 4.6 now documents proposed authoritative Ingredient, UnitOfMeasure, StockLocation, InventoryLot, StockBalance, and StockMovement targets; Procurement retains supplier/receipt facts and Inventory owns all stock effects. See [Phase 4.6](../ingredients-inventory/README.md) and its [receipt contract](../ingredients-inventory/procurement-integration.md). Finance remains owner of invoices, payables, credits/refunds, settlement, tax and landed-cost policy. No standalone Phase 3.2 decision record was found.

## Entity inventory

This proposal contains **25 entities**. Three are justified additions beyond the candidate list: `PurchaseOrderRevisionItem` preserves line-level commercial facts for each immutable revision; `PurchaseApprovalPolicyVersion` pins each approval decision to one effective policy definition; `PurchaseReturnStatusHistory` preserves physical-return and settlement transitions without rewriting the return header.

1. Supplier management: `Supplier`, `SupplierContact`, `SupplierAddress`, `SupplierDocument`, `SupplierStatusHistory`.
2. Sourcing and price: `SupplierIngredient`, `SupplierPriceHistory`.
3. Purchase commitments: `PurchaseOrder`, `PurchaseOrderItem`, `PurchaseOrderRevision`, `PurchaseOrderRevisionItem`, `PurchaseOrderStatusHistory`, `PurchaseOrderAttachment`.
4. Approval: `PurchaseApprovalPolicy`, `PurchaseApprovalPolicyVersion`, `PurchaseApprovalStep`, `PurchaseApproval`.
5. Receiving and quality: `GoodsReceipt`, `GoodsReceiptItem`, `GoodsReceiptLot`, `QualityInspection`, `ReceiptDiscrepancy`.
6. Returns: `PurchaseReturn`, `PurchaseReturnItem`, `PurchaseReturnStatusHistory`.

## Reading guide

1. [Domain overview and project assessment](domain-overview.md)
2. [Supplier profile](supplier-schema.md)
3. [Supplier contacts and addresses](supplier-contacts-addresses-schema.md)
4. [Supplier documents](supplier-documents-schema.md)
5. [Supplier ingredient mappings](supplier-ingredients-schema.md)
6. [Supplier price history](supplier-price-history-schema.md)
7. [Supplier lifecycle](supplier-lifecycle-schema.md)
8. [Purchase order aggregate](purchase-orders-schema.md)
9. [Purchase order line identity and terms](purchase-order-items-schema.md)
10. [Immutable revisions](purchase-order-revisions-schema.md)
11. [Purchase lifecycle](purchase-order-lifecycle.md)
12. [Approval policies and versions](purchase-approval-policies.md)
13. [Approval decisions](purchase-approvals-schema.md)
14. [Goods receipts](goods-receipts-schema.md)
15. [Receipt line quantities](goods-receipt-items-schema.md)
16. [Receipt lots](receipt-lots-schema.md)
17. [Quality inspections](quality-inspections-schema.md)
18. [Receipt discrepancies](receipt-discrepancies-schema.md)
19. [Partial receiving](partial-receiving.md)
20. [Purchase returns](purchase-returns-schema.md)
21. [Inventory integration boundary](inventory-integration.md)
22. [Finance integration boundary](finance-integration.md)
23. [Supplier performance measures](supplier-performance.md)
24. [Worked examples](business-examples.md)
25. [Entity dictionary](entity-dictionary.md)
26. [ER diagrams](suppliers-procurement-erd.md)
27. [Constraints and indexes](constraints-and-indexes.md)
28. [Transaction boundaries and concurrency](transaction-boundaries.md)
29. [Illustrative Prisma fragments](proposed-prisma-models.md)
30. [Requirements traceability](requirements-traceability.md)
31. [Open decisions and blockers](open-decisions.md)
32. [ADR 006](../../decisions/006-suppliers-procurement-schema.md)

The Procurement domain owns supplier commercial metadata, sourcing relationships, purchasing requests and revisions, approval evidence, receiving facts, inspections, discrepancies and return requests. Inventory alone owns stock locations, lots, movements, balances and reservations. Finance alone owns invoices, payables, credit/refund and settlement facts. A PO approval is not supplier payment; receiving does not itself settle an invoice.

## Provisional design principles

- Preserve approved supplier terms on immutable PurchaseOrderRevision and PurchaseOrderRevisionItem rows. A later SupplierPriceHistory change never rewrites an approved purchase.
- Separate draft/submitted revision editing, approval decisions, supplier commitment, receipt progress, and financial settlement. Receipt progress is derived from receipt/inspection facts; settlement belongs to Finance.
- Only inspected and approved accepted quantities may be posted to Inventory. PO creation/approval alone never changes stock.
- Keep exact quantity/price decimals and UOM/conversion snapshots. Precision, rounding, currency, tax, costing, tolerance and conversion policy remain open.
- Keep all branch-scoped activity linked to Phase 4.3 `branches.id`; authorization remains in Identity/RBAC and is checked at the server boundary.
- Use forward references to Phase 4.6 and do not add duplicate Ingredient, Unit, InventoryLot, StockMovement, or Finance models.

### Phase 4.9 forward reference

Finance in Phase 4.9 owns any future supplier payment, provider settlement and reconciliation facts; Procurement owns supplier terms, receipt and return evidence. An approved purchase order/receipt is not a payment or settlement, and this design adds no duplicate Finance records. Invoice/payable, tax, credit and landed-cost treatment remain open under OQ-FIN-001..007 and Procurement/Inventory decisions.

### Phase 4.10 forward reference

Marketing rewards and promotions do not change Procurement purchase orders, supplier prices, approvals, receipts, or returns. A free-product reward refers to Catalog identity and uses Inventory's stock/reservation contract; a conditional paid gift card is a Finance/Legal stored-value question, not a supplier payable or receipt. Phase 4.10 adds no Procurement-owned entity. See [Phase 4.10](../marketing-loyalty/README.md); relevant Finance, Inventory, and Marketing decisions remain open.

### Phase 4.11 forward reference

Phase 4.11 proposes centralized File/FileVersion metadata for future supplier documents and purchase attachments, with typed joins from SupplierDocument/PurchaseOrderAttachment. Procurement remains owner of supplier document type, verification, PO revision, and receipt meaning; File owns storage pointer/version/scan metadata. Earlier field-level storage references need later schema reconciliation. No attachment is deleted by cascade, and OQ-PROC-001/002, OQ-CUSTOM-004, and OQ-DATA-001 remain open. See [Phase 4.11 File design](../content-notifications-audit/file-management-schema.md).



### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.