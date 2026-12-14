# Production Employee Assignments

`ProductionEmployeeAssignment` ties one EmployeeProfile to a batch step, branch and responsibility code, with planned interval/duration, actual duration projection, status and actor timestamps. FK to an active EmployeeBranchAssignment (and its Branch) proves operational membership; no employee or permission role is duplicated. Identity User remains the actor for state changes. Employee skill requirements reference a normalized skill/capability contract or remain explicitly documented until HR skill catalog exists.

Validate employee status, branch assignment covering the schedule date, required skills, and no conflicting confirmed Production allocation. The same employee cannot be booked for overlapping exclusive work intervals; use range exclusion or serialized resource locking. Employee availability outside Production is not modeled in Phase 4.3 (no shift/attendance roster exists); this is a blocker to claiming complete availability. Do not infer absence or payroll from no allocation.

Access to staff assignment is branch-scoped. Retain historical assignment even after employee transfer/end; FKs RESTRICT. No attendance or payroll rows are created. Trace FR-ORG-003, BR-ORG-003, OQ-ORG-003/004, OQ-PROD-003/004, NFR-SEC-003.
