# Production Resource Allocations

`ProductionResourceAllocation` reserves a typed resource for a schedule slot and interval. Fields include UUID, slot FK, `workstation_id?`, `equipment_id?`, `employee_assignment_id?` with exactly one populated; capacity rule FK; start/end UTC; reserved capacity and unit; status `HELD|CONFIRMED|RELEASED|CANCELLED|EXPIRED`; expiry/idempotency; actor/reason/timestamps. Composite checks ensure Branch agreement and status/expiry consistency.

Exclusive resource types use a GiST exclusion constraint on `(resource_id, tstzrange(start,end,'[)'))` where the relevant typed FK is present. Do not impose exclusivity on equipment with approved concurrent capacity. Shared capacity locks the capacity-rule row and checks peak overlapping capacity; successful allocations commit atomically. Different resource types are locked in deterministic `(kind, UUID)` order. Expired holds release idempotently and cannot remain counted.

Allocation is linked to one schedule slot and cannot extend past the approved schedule. Rescheduling creates a new schedule revision, releases old future allocations and inserts new ones in one controlled transaction; recovery records both. Candidate partial index on resource/status/range and slot/status. No capacity guarantee or auto-scheduling policy is approved (OQ-PROD-003/004).
