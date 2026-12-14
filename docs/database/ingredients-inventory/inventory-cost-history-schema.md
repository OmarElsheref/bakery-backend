# Inventory Cost History

> **Status: Proposed immutable valuation ledger.** Accounting policy is not selected.

InventoryCostHistory → inventory_cost_history fields: id uuid PK; inventory_item_id FK; valuation_scope_type BUSINESS/BRANCH candidate; nullable valuation_branch_id FK Branch; currency_code char(3); sequence_number bigint; previous_quantity/value; incoming_quantity/unit_cost/value; new_quantity/value; previous_average_cost/new_average_cost; source_stock_movement_id FK; effective_at/posting_at timestamptz; nullable adjustment_of_cost_history_id self-FK; reason, actor and created_at. Quantity and value use candidate exact numeric fields, e.g. quantity numeric(24,9), value numeric(24,6), unit cost numeric(24,9); scales are not approved.

Unique scope/item/currency/sequence and source movement valuation effect. No independently writable current average is allowed. Read latest history or add a transactionally maintained projection only if measured need justifies it; reconcile any projection to history.

Receipt valuation locks item/scope/currency in deterministic order; reads prior quantity/value; calculates next values; appends history and updates any projection in same transaction as movement. Zero stock, negatives, late landed cost, exchange rates and branch scope remain open. Corrections append linked rows; past history is immutable.

Cost is restricted data. Proposed permissions inventory.cost.read and inventory.cost.history.read are separate from quantity access and branch scoped. Keep costs out of ordinary stock DTO/logs. Retention follows future Finance/Audit policy; no legal period inferred. Index unique scope/item/currency/sequence, item/scope/currency/posting time, unique source movement. Trace: FR-INV-008 TBD, FR-PROD-003 PROPOSED, BR-INV-012 TBD; OQ-INV-005, OQ-FIN-001/002 OPEN.
