# Production Scheduling

`ProductionSchedule` is an immutable revision for one ProductionBatch: UUID, batch FK, revision number, Branch, planned start/end UTC, due instant, priority, planner User, branch timezone/local planning date snapshot, status `DRAFT|PUBLISHED|SUPERSEDED|CANCELLED`, previous schedule FK, idempotency key and timestamps. Unique `(batch_id,revision_number)`; valid positive duration. Rescheduling appends a revision and status event; it does not overwrite an accepted slot.

`ProductionScheduleSlot` assigns one revision to one ProductionBatchStep, start/end UTC, planned workload, and required capability snapshot. Unique schedule/step; endpoints must be inside the batch plan. Slots may run in parallel only where recipe dependency graph permits. Resource allocations point to slots and concrete resources. Recheck branch operating hours, special closures, employee assignment and equipment availability at publication.

Persist instants as UTC `timestamptz`; preserve branch IANA timezone and local date for display/recurrence interpretation. Weekly working hours come from Phase 4.3. DST ambiguous/nonexistent wall times require explicit disambiguation or safe rejection; do not persist recurring schedules as permanent UTC offsets. No optimizer or automatic checkout promise is implemented. OQ-PROD-003/004 and OQ-FUL timing remain open.
