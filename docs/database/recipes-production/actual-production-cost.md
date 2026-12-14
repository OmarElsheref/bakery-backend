# Actual Production Cost

`ProductionCostEntry` is an append-only actual cost fact for one batch: category `RAW_MATERIAL|PACKAGING|DIRECT_LABOR|EQUIPMENT|ENERGY|MANUFACTURING_OVERHEAD|OUTSOURCED_PROCESS|OTHER_DIRECT_COST`; exact quantity/rate/amount/currency; cost basis; source instant; actor/reason; operation/idempotency key; optional reversal/adjustment entry. Exactly one typed source is required (ProductionBatchInput, ProductionLaborEntry, ProductionResourceAllocation, approved OverheadRate application, or future Finance expense line). No generic source type/id. Unique source/category prevents duplicate recognition.

Material cost uses actual input Inventory movement/unit-cost snapshots, not today's supplier price. Do not add the same Inventory cost history twice. Labor time/rate is distinct from payroll. Equipment/energy/outsourced/other costs require an approved typed source and policy; absent Finance source is an implementation blocker. Currency is mandatory and summaries cannot silently mix currencies.

Corrections append a signed adjustment/reversal tied to the original entry and approver; posted entries cannot be edited/deleted. Candidate roles separate `production.cost.view`, `production.cost.post` and `production.cost.adjust`. Index batch/category/time, source unique key, currency/time. Trace FR-PROD-003, BR-PROD-004, OQ-INV-005, OQ-FIN-001/002 and audit questions.
