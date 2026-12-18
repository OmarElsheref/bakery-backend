# Suppliers and Procurement ? final review ERD partition

This partition consolidates the Mermaid diagrams from the existing Phase 4.5 source document. The phase source remains the detailed domain reference. The final review's canonical entity and relationship registries index the whole design. Cross-domain edges are owner references and coordination contracts; they do not grant shared write access.

Source: [phase README](../../suppliers-procurement/README.md) and [phase ERD](../../suppliers-procurement/suppliers-procurement-erd.md). Update the source and this review partition together after an accepted change.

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
