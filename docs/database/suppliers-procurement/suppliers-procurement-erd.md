# Suppliers and Procurement ERD

> **Status: Proposed relationships.** `||` one, `o|` zero or one, `o{` zero or many. Cross-domain forward entities are labeled external and are not defined here.

## Supplier and sourcing

```mermaid
erDiagram
    SUPPLIER ||--o{ SUPPLIER_CONTACT : has
    SUPPLIER ||--o{ SUPPLIER_ADDRESS : has
    SUPPLIER ||--o{ SUPPLIER_DOCUMENT : provides
    FILE ||--o{ SUPPLIER_DOCUMENT : file_identity
    FILE_VERSION o|--o{ SUPPLIER_DOCUMENT : exact_version
    SUPPLIER ||--o{ SUPPLIER_STATUS_HISTORY : lifecycle
    SUPPLIER ||--o{ SUPPLIER_INGREDIENT : offers
    INGREDIENT ||--o{ SUPPLIER_INGREDIENT : sourced_as
    UNIT_OF_MEASURE ||--o{ SUPPLIER_INGREDIENT : purchased_in
    SUPPLIER_INGREDIENT ||--o{ SUPPLIER_PRICE_HISTORY : quoted_at
    USER o|--o{ SUPPLIER_STATUS_HISTORY : actor
```

Supplier ↔ Ingredient is many-to-many via SupplierIngredient. One supplier item mapping owns one purchase unit/package key. No canonical Ingredient/UOM entities are created until Phase 4.6.

## Purchase order revisions and approval

```mermaid
erDiagram
    SUPPLIER ||--o{ PURCHASE_ORDER : receives_orders
    BRANCH ||--o{ PURCHASE_ORDER : scopes
    USER ||--o{ PURCHASE_ORDER : requests
    PURCHASE_ORDER ||--o{ PURCHASE_ORDER_ITEM : stable_lines
    PURCHASE_ORDER ||--o{ PURCHASE_ORDER_REVISION : revisions
    PURCHASE_ORDER ||--o{ PURCHASE_ORDER_STATUS_HISTORY : lifecycle
    PURCHASE_ORDER_REVISION ||--o{ PURCHASE_ORDER_REVISION_ITEM : snapshots
    PURCHASE_ORDER_ITEM ||--o{ PURCHASE_ORDER_REVISION_ITEM : identifies
    SUPPLIER_INGREDIENT ||--o{ PURCHASE_ORDER_REVISION_ITEM : vendor_item
    INGREDIENT ||--o{ PURCHASE_ORDER_REVISION_ITEM : ingredient
    UNIT_OF_MEASURE ||--o{ PURCHASE_ORDER_REVISION_ITEM : unit_snapshot
    PURCHASE_ORDER_REVISION ||--o{ PURCHASE_ORDER_ATTACHMENT : evidence
    FILE ||--o{ PURCHASE_ORDER_ATTACHMENT : file_identity
    FILE_VERSION o|--o{ PURCHASE_ORDER_ATTACHMENT : exact_version
    PURCHASE_APPROVAL_POLICY ||--o{ PURCHASE_APPROVAL_POLICY_VERSION : versions
    BRANCH o|--o{ PURCHASE_APPROVAL_POLICY : branch_scope
    PURCHASE_APPROVAL_POLICY_VERSION ||--o{ PURCHASE_APPROVAL_STEP : defines
    PURCHASE_ORDER_REVISION o|--o{ PURCHASE_APPROVAL : reviewed_revision
    PURCHASE_APPROVAL_POLICY_VERSION ||--o{ PURCHASE_APPROVAL : snapshotted_policy
    PURCHASE_APPROVAL_STEP ||--o{ PURCHASE_APPROVAL : required_step
```

Approval rows reference the exact revision and policy version. The optional relation in the diagram does not permit a submitted revision to bypass its required approvals. Required decisions are instantiated for applicable policy steps and validated before commitment.

## Receipt, inspection, discrepancy and returns

```mermaid
erDiagram
    PURCHASE_ORDER_REVISION ||--o{ GOODS_RECEIPT : delivered_against
    PURCHASE_ORDER ||--o{ GOODS_RECEIPT : receives
    SUPPLIER ||--o{ GOODS_RECEIPT : delivers
    BRANCH ||--o{ GOODS_RECEIPT : receives_at
    STOCK_LOCATION ||--o{ GOODS_RECEIPT : destination
    GOODS_RECEIPT ||--o{ GOODS_RECEIPT_ITEM : lines
    PURCHASE_ORDER_REVISION_ITEM ||--o{ GOODS_RECEIPT_ITEM : authorized_line
    GOODS_RECEIPT_ITEM ||--o{ GOODS_RECEIPT_LOT : split_into
    INVENTORY_LOT o|--o{ GOODS_RECEIPT_LOT : posted_lot
    GOODS_RECEIPT_ITEM ||--o{ QUALITY_INSPECTION : inspected
    GOODS_RECEIPT_LOT o|--o{ QUALITY_INSPECTION : optional_lot_scope
    GOODS_RECEIPT ||--o{ RECEIPT_DISCREPANCY : exceptions
    GOODS_RECEIPT_ITEM o|--o{ RECEIPT_DISCREPANCY : line_exception
    GOODS_RECEIPT ||--o{ PURCHASE_RETURN : return_source
    PURCHASE_RETURN ||--o{ PURCHASE_RETURN_ITEM : contains
    GOODS_RECEIPT_ITEM ||--o{ PURCHASE_RETURN_ITEM : source_item
    GOODS_RECEIPT_LOT o|--o{ PURCHASE_RETURN_ITEM : source_lot
    INVENTORY_LOT o|--o{ PURCHASE_RETURN_ITEM : inventory_source
    PURCHASE_RETURN ||--o{ PURCHASE_RETURN_STATUS_HISTORY : lifecycle
    STOCK_MOVEMENT o|--o{ GOODS_RECEIPT : inventory_posting
    STOCK_MOVEMENT o|--o{ PURCHASE_RETURN : return_dispatch
```

STOCK_LOCATION, INVENTORY_LOT and STOCK_MOVEMENT target the proposed Phase 4.6 relations; final physical FK and migration ordering remain review gates. Procurement does not write the Inventory ledger. A QualityInspection targets one receipt line or lot line, with transaction validation preventing duplicate quantity coverage. See ../ingredients-inventory/ingredients-inventory-erd.md.

## Complete domain relationship cardinalities

- Supplier 1:M contacts, addresses, documents, status history, supplier item mappings, and price history through SupplierIngredient.
- Supplier M:N Ingredient through SupplierIngredient; a supplier may quote many ingredients and an ingredient may have multiple supplier mappings.
- PurchaseOrder 1:M stable line identities, immutable revisions, and status history. One root fixes one Supplier and Branch.
- PurchaseOrderRevision 1:M immutable revision items, attachments, and approval decisions; a submitted/committed revision remains historical.
- ApprovalPolicy 1:M immutable policy versions; one version 1:M steps; each applicable revision/step/slot has one PurchaseApproval decision row.
- PurchaseOrderRevision 1:M GoodsReceipts; each GoodsReceipt 1:M receipt items; each item can be split into lots and inspected through one or more superseding attempts.
- PurchaseReturn 1:M return items and status events; return items point to the original accepted receipt item/lot and future InventoryLot. Finance settlement is an external reference.
- All actors reference Phase 4.2 User; all branch scope references Phase 4.3 Branch. Composite FKs/transactions enforce supplier, branch, PO, revision and receipt ownership.

