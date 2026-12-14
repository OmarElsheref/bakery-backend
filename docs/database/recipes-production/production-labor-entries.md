# Production Labor Entries

`ProductionLaborEntry` records actual direct work: UUID, Batch FK, optional BatchStep FK, EmployeeProfile FK or controlled labor category (exactly one), duration seconds/minutes, cost-rate snapshot, amount/currency, rate effective/source evidence, actor, approval state/time, posting timestamp, idempotency key and adjustment/reversal relation. Actual time is distinct from scheduled assignment duration. Positive duration; rate/amount exact numeric; currency code required.

A unique source key prevents duplicate posting of one approved work interval. Overlapping entries for the same employee/step are rejected or reviewed; retries reuse the same key. Cost rate is a sensitive snapshot, not employee salary or payroll. If rate is unavailable or not approved, labor cost remains unpriced/TBD rather than inferred. Adjustments append reversals/new entries.

`production.cost.view` and `production.labor.cost.view` are proposed separate permissions, branch scoped. No payroll, attendance, wage schedule, taxation or Finance journal is implemented. Retention and confidentiality policy remain open. Index `(batch_id,posted_at)`, `(employee_profile_id,posted_at)`, `(currency,posted_at)`. Trace FR-PROD-003, OQ-PROD-004, OQ-FIN-001/002, NFR-SEC-003.
