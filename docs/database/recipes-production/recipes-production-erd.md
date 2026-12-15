# Recipes and Production ER Diagrams

> Proposed logical cardinalities only. External Phase 4.2-4.6 entities are references; Phase 4.8 proposes the Sales target while Finance remains future. All cross-domain edges are forward contracts until schemas are integrated. Diagram edges show FK ownership, not permission to write another domain.

## 1. Recipes and versioned BOM

~~~mermaid
erDiagram
  RECIPE ||--|{ RECIPE_VERSION : versions
  RECIPE_VERSION ||--o{ RECIPE_VERSION_LIFECYCLE_EVENT : transitions
  RECIPE_VERSION ||--o{ RECIPE_INGREDIENT : requires
  INVENTORY_ITEM ||--o{ RECIPE_INGREDIENT : input
  RECIPE_VERSION ||--|{ RECIPE_OUTPUT : produces
  INVENTORY_ITEM ||--o{ RECIPE_OUTPUT : output
  RECIPE_VERSION ||--o{ RECIPE_SCALING_RULE : scales_by
  RECIPE_VERSION ||--o{ RECIPE_SUBSTITUTION_RULE : approves
  RECIPE_INGREDIENT ||--o{ RECIPE_SUBSTITUTION_RULE : may_substitute
~~~

## 2. Multi-level BOM, recipe steps and dependencies

~~~mermaid
erDiagram
  RECIPE_VERSION ||--o{ RECIPE_INGREDIENT : has_input
  RECIPE_INGREDIENT o|--o| RECIPE_VERSION : planning_child_version
  RECIPE_VERSION ||--o{ RECIPE_STEP : defines
  RECIPE_STEP ||--o{ RECIPE_STEP_MATERIAL : uses
  RECIPE_INGREDIENT ||--o{ RECIPE_STEP_MATERIAL : assigned_to
  RECIPE_STEP ||--o{ RECIPE_STEP_DEPENDENCY : predecessor_or_successor
  RECIPE_STEP ||--o{ RECIPE_STEP : precedes
~~~

A cycle across RecipeVersion/InventoryItem children is a graph invariant validated on release, not an ERD-level property.

## 3. Product customization resolution

~~~mermaid
erDiagram
  RECIPE_VERSION ||--o{ RECIPE_OPTION_RULE : permits
  PRODUCT_CONFIGURATION_VERSION ||--o{ RECIPE_OPTION_RULE : exact_catalog_revision
  PRODUCT_OPTION_VALUE ||--o{ RECIPE_OPTION_RULE : selected_value
  RECIPE_OPTION_RULE o|--o{ RECIPE_INGREDIENT : affects_input
  PRODUCTION_ORDER_ITEM ||--o| PRODUCTION_CONFIGURATION_SNAPSHOT : owns_snapshot
  PRODUCT_VARIANT ||--o{ PRODUCTION_CONFIGURATION_SNAPSHOT : target
  PRODUCT_CONFIGURATION_VERSION ||--o{ PRODUCTION_CONFIGURATION_SNAPSHOT : pinned
  RECIPE_VERSION ||--o{ PRODUCTION_CONFIGURATION_SNAPSHOT : selected_recipe
  PRODUCTION_CONFIGURATION_SNAPSHOT ||--o{ PRODUCTION_CONFIGURATION_SELECTION : selected
  PRODUCT_OPTION_VALUE ||--o{ PRODUCTION_CONFIGURATION_SELECTION : catalog_value
~~~

## 4. Orders, items, batches, actual input and output

~~~mermaid
erDiagram
  PRODUCTION_ORDER ||--|{ PRODUCTION_ORDER_ITEM : contains
  INVENTORY_ITEM ||--o{ PRODUCTION_ORDER_ITEM : target_output
  RECIPE_VERSION ||--o{ PRODUCTION_ORDER_ITEM : chosen_version
  PRODUCTION_ORDER_ITEM ||--o{ PRODUCTION_BATCH : split_into
  RECIPE_VERSION ||--o{ PRODUCTION_BATCH : exact_version
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_INPUT : consumes
  PRODUCTION_BATCH_INPUT ||--o{ PRODUCTION_BATCH_INPUT_MOVEMENT : posts
  STOCK_MOVEMENT_ENTRY ||--o| PRODUCTION_BATCH_INPUT_MOVEMENT : authoritative_issue_return
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_OUTPUT : records
  INVENTORY_LOT ||--o{ PRODUCTION_BATCH_OUTPUT : resulting_lot
  STOCK_MOVEMENT_ENTRY ||--o| PRODUCTION_BATCH_OUTPUT : authoritative_output
  RECIPE_OUTPUT ||--o{ PRODUCTION_BATCH_OUTPUT : planned_output
~~~

## 5. Steps and schedules

~~~mermaid
erDiagram
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_STEP : executes
  RECIPE_STEP ||--o{ PRODUCTION_BATCH_STEP : source_snapshot
  PRODUCTION_BATCH_STEP ||--o{ PRODUCTION_SCHEDULE_SLOT : scheduled
  PRODUCTION_SCHEDULE ||--|{ PRODUCTION_SCHEDULE_SLOT : revision_slots
  PRODUCTION_BATCH ||--o{ PRODUCTION_SCHEDULE : revisions
  PRODUCTION_SCHEDULE o|--o| PRODUCTION_SCHEDULE : supersedes
  PRODUCTION_STATUS_HISTORY }o--o| PRODUCTION_BATCH : typed_owner
  PRODUCTION_STATUS_HISTORY }o--o| PRODUCTION_ORDER : typed_owner
~~~

## 6. Workstations, equipment, capacity and employees

~~~mermaid
erDiagram
  BRANCH ||--o{ PRODUCTION_WORKSTATION : scopes
  PRODUCTION_WORKSTATION_TYPE ||--o{ PRODUCTION_WORKSTATION : classifies
  PRODUCTION_WORKSTATION ||--o{ PRODUCTION_EQUIPMENT : hosts
  PRODUCTION_CAPABILITY ||--o{ WORKSTATION_CAPABILITY : identifies
  PRODUCTION_WORKSTATION ||--o{ WORKSTATION_CAPABILITY : has
  PRODUCTION_CAPABILITY ||--o{ EQUIPMENT_CAPABILITY : identifies
  PRODUCTION_EQUIPMENT ||--o{ EQUIPMENT_CAPABILITY : has
  PRODUCTION_CAPACITY_RULE }o--o| PRODUCTION_WORKSTATION : scoped_target
  PRODUCTION_CAPACITY_RULE }o--o| PRODUCTION_EQUIPMENT : scoped_target
  PRODUCTION_CAPACITY_RULE }o--o| PRODUCTION_CAPABILITY : scoped_target
  PRODUCTION_SCHEDULE_SLOT ||--o{ PRODUCTION_RESOURCE_ALLOCATION : reserves
  PRODUCTION_EMPLOYEE_ASSIGNMENT ||--o{ PRODUCTION_RESOURCE_ALLOCATION : employee_target
  EMPLOYEE_PROFILE ||--o{ PRODUCTION_EMPLOYEE_ASSIGNMENT : assigned
  PRODUCTION_BATCH_STEP ||--o{ PRODUCTION_EMPLOYEE_ASSIGNMENT : work
  PRODUCTION_BATCH_STEP ||--o{ PRODUCTION_LABOR_ENTRY : labor
~~~

Typed nullable FKs in ProductionCapacityRule/ResourceAllocation are alternatives guarded by exactly-one and same-branch checks.

## 7. Quality, rework and status history

~~~mermaid
erDiagram
  QUALITY_CHECK_TEMPLATE ||--|{ QUALITY_CHECK_TEMPLATE_VERSION : versions
  QUALITY_CHECK_TEMPLATE_VERSION ||--|{ QUALITY_CHECK_ITEM : criteria
  PRODUCTION_BATCH ||--o{ PRODUCTION_QUALITY_CHECK : inspected
  PRODUCTION_BATCH_OUTPUT o|--o{ PRODUCTION_QUALITY_CHECK : output_scope
  QUALITY_CHECK_TEMPLATE_VERSION ||--o{ PRODUCTION_QUALITY_CHECK : applied
  PRODUCTION_QUALITY_CHECK ||--|{ PRODUCTION_QUALITY_RESULT : results
  QUALITY_CHECK_ITEM ||--o{ PRODUCTION_QUALITY_RESULT : criterion
  PRODUCTION_BATCH_OUTPUT ||--o{ PRODUCTION_REWORK_RECORD : affected
  PRODUCTION_REWORK_RECORD ||--o| PRODUCTION_BATCH : rework_batch
  PRODUCTION_BATCH ||--o{ PRODUCTION_STATUS_HISTORY : history
~~~

## 8. Cost, planning and inventory lineage

~~~mermaid
erDiagram
  PRODUCTION_BATCH ||--o{ PRODUCTION_COST_ESTIMATE : estimate
  PRODUCTION_COST_ESTIMATE ||--|{ PRODUCTION_COST_ESTIMATE_LINE : detail
  PRODUCTION_BATCH ||--o{ PRODUCTION_COST_ENTRY : actual_cost
  PRODUCTION_OVERHEAD_RATE ||--o{ PRODUCTION_COST_ENTRY : applied_rate
  PRODUCTION_COST_SUMMARY ||--|{ PRODUCTION_COST_ALLOCATION : allocates
  PRODUCTION_COST_ENTRY ||--o{ PRODUCTION_COST_ALLOCATION : pool
  PRODUCTION_BATCH_OUTPUT ||--o{ PRODUCTION_COST_ALLOCATION : recipient
  PRODUCTION_MATERIAL_PLAN ||--|{ PRODUCTION_MATERIAL_REQUIREMENT : explodes
  INVENTORY_ITEM ||--o{ PRODUCTION_MATERIAL_REQUIREMENT : required
  INVENTORY_LOT ||--o{ PRODUCTION_BATCH_INPUT : consumed_lot
  INVENTORY_LOT ||--o{ PRODUCTION_BATCH_OUTPUT : produced_lot
  GOODS_RECEIPT_LOT ||--o{ INVENTORY_LOT : supplier_trace
~~~

## 9. Complete domain outline and dependencies

~~~mermaid
erDiagram
  RECIPE ||--|{ RECIPE_VERSION : versions
  RECIPE_VERSION ||--o{ RECIPE_INGREDIENT : input
  RECIPE_VERSION ||--|{ RECIPE_OUTPUT : output
  RECIPE_VERSION ||--o{ RECIPE_STEP : instructions
  RECIPE_VERSION ||--o{ RECIPE_OPTION_RULE : options
  PRODUCTION_ORDER ||--|{ PRODUCTION_ORDER_ITEM : demand
  PRODUCTION_ORDER_ITEM ||--o{ PRODUCTION_BATCH : execution
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_INPUT : actual_input
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_OUTPUT : actual_output
  PRODUCTION_BATCH ||--o{ PRODUCTION_BATCH_STEP : actual_steps
  PRODUCTION_BATCH ||--o{ PRODUCTION_QUALITY_CHECK : quality
  PRODUCTION_BATCH ||--o{ PRODUCTION_COST_ENTRY : cost
  PRODUCTION_BATCH ||--o{ PRODUCTION_SCHEDULE : schedule
  PRODUCTION_SCHEDULE ||--o{ PRODUCTION_SCHEDULE_SLOT : slots
  PRODUCTION_SCHEDULE_SLOT ||--o{ PRODUCTION_RESOURCE_ALLOCATION : resources
  PRODUCTION_BATCH ||--o{ PRODUCTION_REWORK_RECORD : rework_history
  INVENTORY_ITEM ||--o{ RECIPE_INGREDIENT : inventory_input
  INVENTORY_ITEM ||--o{ RECIPE_OUTPUT : inventory_output
  STOCK_MOVEMENT_ENTRY ||--o| PRODUCTION_BATCH_INPUT_MOVEMENT : input_ledger
  STOCK_MOVEMENT_ENTRY ||--o| PRODUCTION_BATCH_OUTPUT : output_ledger
  PRODUCT_VARIANT ||--o{ INVENTORY_ITEM : catalog_identity
  BRANCH ||--o{ PRODUCTION_ORDER : operational_scope
  EMPLOYEE_PROFILE ||--o{ PRODUCTION_EMPLOYEE_ASSIGNMENT : assigned_worker
  PRODUCTION_BATCH ||--o{ PRODUCTION_STATUS_HISTORY : state_history
~~~

SalesOrderLine, CustomQuoteRevision, Inventory StockReservation/Allocation/CostHistory/Waste, Identity User/RBAC and central Audit are typed external dependencies. They are not owned or redefined here. Trace relationships in [entity dictionary](entity-dictionary.md).
