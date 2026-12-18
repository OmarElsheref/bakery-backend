# Ingredients and Inventory ER Diagrams

> **Status: Proposed logical cardinalities.** Cross-domain Production entities link to proposed Phase 4.7; Sales targets are proposed in [Phase 4.8](../cart-orders-pricing/README.md); Finance remains future.

## Catalogue and units

~~~mermaid
erDiagram
  INGREDIENT_CATEGORY o|--o{ INGREDIENT_CATEGORY : parent
  INGREDIENT_CATEGORY ||--o{ INGREDIENT : classifies
  UNIT_OF_MEASURE ||--o{ INGREDIENT : base_unit
  INGREDIENT ||--o| INVENTORY_ITEM : stock_identity
  UNIT_OF_MEASURE ||--o{ INVENTORY_ITEM : canonical_unit
  PRODUCT_VARIANT o|--o| INVENTORY_ITEM : optional_stock_identity
  UNIT_OF_MEASURE ||--o{ UNIT_CONVERSION : source
  UNIT_OF_MEASURE ||--o{ UNIT_CONVERSION : target
  INGREDIENT ||--o{ INGREDIENT_UNIT_CONVERSION : package
  UNIT_OF_MEASURE ||--o{ INGREDIENT_UNIT_CONVERSION : input_unit
~~~

## Storage, lot and balance

~~~mermaid
erDiagram
  BRANCH ||--o{ WAREHOUSE : owns
  EMPLOYEE_PROFILE o|--o{ WAREHOUSE : manages
  WAREHOUSE ||--o{ STOCK_LOCATION : contains
  STOCK_LOCATION o|--o{ STOCK_LOCATION : parent
  INVENTORY_ITEM ||--o{ INVENTORY_LOT : tracks
  GOODS_RECEIPT_LOT o|--o| INVENTORY_LOT : source_lot
  INVENTORY_ITEM ||--o{ STOCK_BALANCE : balances
  STOCK_LOCATION ||--o{ STOCK_BALANCE : holds
  INVENTORY_LOT o|--o{ STOCK_BALANCE : split_across
~~~

## Ledger and reservation

~~~mermaid
erDiagram
  INVENTORY_OPERATION ||--o| STOCK_MOVEMENT : posts
  STOCK_MOVEMENT ||--|{ STOCK_MOVEMENT_ENTRY : contains
  INVENTORY_ITEM ||--o{ STOCK_MOVEMENT_ENTRY : affects
  STOCK_LOCATION ||--o{ STOCK_MOVEMENT_ENTRY : at_location
  INVENTORY_LOT o|--o{ STOCK_MOVEMENT_ENTRY : traces
  USER ||--o{ INVENTORY_OPERATION : acts
  BRANCH ||--o{ INVENTORY_OPERATION : scopes
  STOCK_RESERVATION ||--o{ INVENTORY_OPERATION : lifecycle_actions
  BRANCH ||--o{ STOCK_RESERVATION : scopes
  STOCK_RESERVATION ||--|{ STOCK_RESERVATION_ITEM : has
  INVENTORY_ITEM ||--o{ STOCK_RESERVATION_ITEM : requested
  STOCK_RESERVATION_ITEM ||--o{ STOCK_RESERVATION_ALLOCATION : splits
  STOCK_BALANCE ||--o{ STOCK_RESERVATION_ALLOCATION : allocates
~~~

## Transfer, adjustment, count, waste

~~~mermaid
erDiagram
  STOCK_TRANSFER ||--|{ STOCK_TRANSFER_ITEM : lines
  STOCK_TRANSFER ||--o{ STOCK_TRANSFER_DISPATCH : dispatches
  STOCK_TRANSFER_DISPATCH ||--|{ STOCK_TRANSFER_DISPATCH_ITEM : posts
  STOCK_TRANSFER ||--o{ STOCK_TRANSFER_RECEIPT : receives
  STOCK_TRANSFER_RECEIPT ||--|{ STOCK_TRANSFER_RECEIPT_ITEM : lines
  STOCK_TRANSFER_ITEM ||--o{ STOCK_TRANSFER_DISPATCH_ITEM : dispatched_as
  STOCK_TRANSFER_DISPATCH_ITEM ||--o{ STOCK_TRANSFER_RECEIPT_ITEM : reconciled
  STOCK_ADJUSTMENT ||--|{ STOCK_ADJUSTMENT_ITEM : lines
  INVENTORY_COUNT ||--|{ INVENTORY_COUNT_ITEM : counts
  INVENTORY_COUNT_ITEM ||--o{ INVENTORY_COUNT_RECOUNT : recounts
  INVENTORY_COUNT o|--o| STOCK_ADJUSTMENT : adjustment
  INVENTORY_WASTE_RECORD }o--|| STOCK_MOVEMENT : disposal
  INVENTORY_REORDER_RULE }o--|| INVENTORY_ITEM : threshold
  INVENTORY_ALERT }o--|| INVENTORY_ITEM : condition
~~~

## Valuation, reorder and alert associations

~~~mermaid
erDiagram
  INVENTORY_ITEM ||--o{ INVENTORY_COST_HISTORY : values
  STOCK_MOVEMENT ||--o{ INVENTORY_COST_HISTORY : basis
  INVENTORY_COST_HISTORY o|--o{ INVENTORY_COST_HISTORY : correction_of
  STOCK_ADJUSTMENT ||--|{ STOCK_ADJUSTMENT_ITEM : lines
  STOCK_ADJUSTMENT_ITEM }o--|| INVENTORY_ITEM : changes
  STOCK_ADJUSTMENT_ITEM }o--o| INVENTORY_LOT : optional_lot
  STOCK_MOVEMENT o|--o| STOCK_ADJUSTMENT : posts
  STOCK_MOVEMENT o|--o| INVENTORY_WASTE_RECORD : disposes
  INVENTORY_REORDER_RULE }o--|| INVENTORY_ITEM : threshold
  SUPPLIER_INGREDIENT o|--o{ INVENTORY_REORDER_RULE : preferred_source
  INVENTORY_ALERT }o--|| INVENTORY_ITEM : condition
  STOCK_LOCATION o|--o{ INVENTORY_ALERT : scoped_to
  INVENTORY_LOT o|--o{ INVENTORY_ALERT : expiry_or_quality
  INVENTORY_OPERATION o|--o{ INVENTORY_ALERT : source_event
~~~

## Complete Inventory domain summary

~~~mermaid
erDiagram
  INGREDIENT_CATEGORY ||--o{ INGREDIENT : classifies
  INGREDIENT ||--o| INVENTORY_ITEM : stockable_material
  PRODUCT_VARIANT o|--o| INVENTORY_ITEM : optional_stocked_variant
  UNIT_OF_MEASURE ||--o{ INVENTORY_ITEM : base_unit
  INVENTORY_ITEM ||--o{ INVENTORY_LOT : lot_identity
  BRANCH ||--o{ WAREHOUSE : branch_scope
  WAREHOUSE ||--o{ STOCK_LOCATION : location_tree
  INVENTORY_ITEM ||--o{ STOCK_BALANCE : current_projection
  STOCK_LOCATION ||--o{ STOCK_BALANCE : holds
  INVENTORY_LOT o|--o{ STOCK_BALANCE : optional_lot
  INVENTORY_OPERATION ||--o| STOCK_MOVEMENT : idempotent_post
  STOCK_MOVEMENT ||--|{ STOCK_MOVEMENT_ENTRY : signed_effects
  STOCK_RESERVATION ||--|{ STOCK_RESERVATION_ITEM : demand
  STOCK_RESERVATION_ITEM ||--o{ STOCK_RESERVATION_ALLOCATION : allocate
  STOCK_TRANSFER ||--o{ STOCK_TRANSFER_DISPATCH : dispatch
  STOCK_TRANSFER ||--o{ STOCK_TRANSFER_RECEIPT : receipt
  INVENTORY_COUNT ||--o{ INVENTORY_COUNT_ITEM : snapshot
  INVENTORY_COUNT_ITEM ||--o{ INVENTORY_COUNT_RECOUNT : attempts
  STOCK_ADJUSTMENT ||--|{ STOCK_ADJUSTMENT_ITEM : correction
  INVENTORY_WASTE_RECORD ||--o| STOCK_MOVEMENT : approved_disposal
~~~

Cardinality notation: one warehouse belongs to one branch and has many locations; one stock item may have many locations, lots, balances and movements; a lot may occupy many location/state balance rows; a reservation item may split into many allocations; a transfer may have many dispatches and receipts; a count item has many recount attempts but one finalized adjustment. Optionality is marked by o; required by ||. Composite same-branch/item/lot FKs and exactly-one-source CHECKs supplement the diagram.
