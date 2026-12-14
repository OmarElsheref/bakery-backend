# Transaction Boundaries and Recovery

| Use case | Atomic boundary / locks | Retry and recovery |
| --- | --- | --- |
| Recipe release | Lock Recipe and version; validate references, BOM cycles, interval, digest; append lifecycle event | Unique version/release key; stale row_version retry; failed validation leaves draft |
| Order approval | Lock order/item; verify typed source, branch, accepted catalog snapshot, exact recipe and capacity/estimate policy | Idempotency key; no external Sales/Finance call while holding DB locks |
| Material planning | Snapshot recipe/config and Inventory read version; calculate in read transaction | Mark plan stale if inputs change; revalidate before approval |
| Schedule publish/reschedule | Lock batch/steps and resource IDs sorted by `(kind,id)`; check branch calendar and overlapping capacity; append schedule revision and allocations | Exclusion/unique guard; release stale future holds once; retry with bounded backoff |
| Inventory reservation | Inventory-owned transaction over reservation, allocations, balances and movement; item/location/lot sorted | Existing idempotent operation returned on retry; never negative stock |
| Batch start | Lock batch and active schedule; confirm materials/reservations and resource assignments | Conditional state transition by row_version; no status-only start if readiness failed |
| Actual material issue/return | One use case writes BatchInput/Movement facts, Inventory operation/entry, reservation counters and cost snapshot | Unique key per input posting; same DB transaction or outbox/reconcile if domains separate |
| Batch output posting | Lock batch/output totals and target balance; write output/lot, Inventory operation/movement, quality bucket and batch status projection | Unique source operation; cumulative quantity guard; retry returns existing posting |
| Quality release | Lock check/output and exact quantities; append decision and Inventory reclassification operation | One idempotent release per quantity tranche; partial failure leaves quantity held |
| Waste post | Link production loss/disposal source to InventoryWasteRecord and one Inventory movement | Unique disposal/source key; retry cannot deduct twice |
| Rework initiation | Lock original output/disposition; create rework record, new order/batch and reservations | Unique rework sequence; original history retained if resource reservation fails |
| Cost posting/finalization | Lock cost revision, source, allocations and Inventory valuation contract; append cost entries/summary | Unique typed source/currency; late costs append adjustment/revision |
| Cancellation/failure | Lock order/batch; stop future schedules, release unused Inventory/resource reservations, preserve posted facts | Idempotent compensation; no attempted rollback of committed stock history |

## Concurrency policy

Prefer conditional updates, row locks and unique constraints over global SERIALIZABLE transactions. Use deterministic lock order for recipe graph IDs, balance grain IDs, batch outputs and resource identifiers. Use optimistic `row_version` for edits and status projections. Retry only bounded transient conflicts with the same idempotency key. Do not call external services while holding database locks.

Inventory and Production are modules in a planned modular monolith; same-database atomic writes are the proposal. If deployment later separates them, replace cross-schema atomic assumptions with outbox/inbox, idempotent commands, reconciliation and compensating operations. External Sales/payment events cannot be rolled back as a SQL transaction.

Tests should cover concurrent release, cycle creation, last-stock reservation, shared-capacity oversell, duplicate issue/output/quality/waste/cost requests, stale schedule revision, partial output, deadlock/retry and crash recovery. No new tests are added in this documentation phase. Trace NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001.
