# Production Quality Checks

`ProductionQualityCheck` records one inspection attempt: Batch FK; optional BatchOutput and BatchStep FKs; exact QualityCheckTemplateVersion; inspector EmployeeProfile/User; inspection time; inspected quantity/UOM; overall outcome; reviewer/approval fields; evidence reference and idempotency key. Repeated checks are distinct rows. Quantity-bearing checks target an output; batch/step-only checks carry no accepted/rejected output totals. Partial acceptance is recorded per output/disposition tranche, not overwritten on a previous check.

`ProductionQualityResult` records one result per check/template item: exact item FK, typed boolean/numeric/category/text value (exactly one), unit, pass/fail/observation, comments/evidence reference and actor/time. Value kind and min/max are validated against immutable template version. A check cannot be completed while required items are missing; critical failure requires authorized review.

Inspector must be branch-authorized and cannot release stock by inserting a result. Release is a separate dynamic permission/approval and Inventory command. Evidence is restricted and retention-limited. Index by branch/status/time, batch/time and output/template version. Trace FR-PROD-002, BR-PROD-002/006, NFR-SEC-003, OQ-PROD-002.
