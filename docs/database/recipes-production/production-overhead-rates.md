# Production Overhead Rates

`ProductionOverheadRate` versions an approved branch/business-scope allocation rule: cost category, basis `LABOR_HOURS|MACHINE_HOURS|OUTPUT_QUANTITY|BATCH_COUNT|OTHER_APPROVED`, exact rate/currency, unit basis, effective `[from,to)`, approver, status and reason. Optional branch and typed resource/classification scope must be mutually consistent. Positive/negative rates require a separate signed adjustment policy; ordinary rate is nonnegative.

Estimated overhead and actual overhead are separate. Actual applied amount snapshots rate version, measured driver quantity, currency, batch and source allocation/operation into a ProductionCostEntry. A later rate change cannot change historical batches. No double allocation through both equipment rate and general overhead. If rate or usage evidence is missing, mark unallocated and block finalization when the owner policy requires it.

Effective intervals cannot overlap for same scope/category/basis; serialize with parent scope lock or PostgreSQL range exclusion. Index active lookup by scope/category/effective interval. Owner must approve basis, scope, variance, tax/accounting treatment and rate values. No general ledger or payroll is created. Trace FR-PROD-003, OQ-PROD-004, OQ-INV-005, OQ-FIN-001/002.
