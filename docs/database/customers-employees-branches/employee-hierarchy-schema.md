# Employee Reporting Hierarchy

> **Status: Proposed adjacency-list relationship on `EmployeeProfile`; no separate hierarchy table.**

`EmployeeProfile.reporting_manager_employee_id` is a nullable self-FK. One manager can have zero or many direct reports; an employee has zero or one direct manager. This adjacency list supports ordinary “manager and direct reports” queries and PostgreSQL recursive CTEs for an organizational tree. A closure table is not justified by any current requirement and would add duplicated transitive edges and maintenance risk.

## Invariants and enforcement

- The FK must reference an existing EmployeeProfile, with `ON DELETE RESTRICT`; employee rows are archived/terminated rather than deleted.
- A row check prevents `reporting_manager_employee_id = id`.
- A valid manager must be employed and eligible under the approved policy. If managers must be active or share a branch assignment with a report, that cross-row/domain rule is checked in the owning Organization use case; a simple FK cannot enforce it.
- Longer cycles (A → B → C → A) cannot be rejected by a normal CHECK. Before changing a manager, run a recursive query from the proposed manager's chain and reject if it reaches the employee. Serialize concurrent hierarchy changes by locking a stable organization/tree coordination row or the affected employee rows in deterministic order, then recheck before commit. The precise lock protocol should be validated under the selected isolation level and concurrent-connection test.
- If the rule requires every report and manager to share an active branch, validate assignments in both `EmployeeBranchAssignment` and Identity `UserRoleAssignment`; reporting structure itself never grants branch authorization.

Recommended query index: `(reporting_manager_employee_id, employment_status)` for direct reports. Recursive traversal must be bounded and cycle-safe even if writes validate the invariant; unexpected historical cycles must not cause unbounded reads.

Changes to manager are recorded in `EmployeeEmploymentHistory` in the same transaction. There is no cascade from manager deletion because referenced employees preserve organizational history.

**Trace:** FR-ORG-003; BR-ORG-003, BR-AUD-001; OQ-ORG-003, OQ-ADM-001, OQ-AUD-001/002.
