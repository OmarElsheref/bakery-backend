# Customers, Employees, and Branches ER Diagrams

> **Status: Proposed ERD.** The diagrams show 11 Phase 4.3 entities plus explicitly marked Phase 4.2 external dependencies. They do not create tables.

## 1. Customer and identity

```mermaid
erDiagram
  USERS ||--o| CUSTOMER_PROFILES : has_optional_profile
  BRANCHES o|--o{ CUSTOMER_PROFILES : preferred_by
  CUSTOMER_PROFILES ||--o{ CUSTOMER_ADDRESSES : saves
```

Each CustomerProfile has exactly one User and each User has zero or one CustomerProfile. The optional preferred Branch can be shared by many customers. A customer profile has zero or many saved addresses; each address has exactly one owning profile. Profiles and addresses are customer-domain records. User language/contact/authentication and UserConsent remain Identity-owned.

A mutable saved address is not the historical order delivery address. At order confirmation, Sales/Orders copies the necessary values and selected branch into the proposed immutable [Phase 4.8 OrderAddress](../cart-orders-pricing/order-addresses-schema.md).

## 2. Employee organization and authorization boundary

```mermaid
erDiagram
  USERS ||--o| EMPLOYEE_PROFILES : has_optional_profile
  DEPARTMENTS o|--o{ EMPLOYEE_PROFILES : current_department
  JOB_POSITIONS o|--o{ EMPLOYEE_PROFILES : current_position
  DEPARTMENTS o|--o{ JOB_POSITIONS : groups
  EMPLOYEE_PROFILES o|--o{ EMPLOYEE_PROFILES : manages
  EMPLOYEE_PROFILES ||--o{ EMPLOYEE_EMPLOYMENT_HISTORY : changes
  EMPLOYEE_PROFILES ||--o{ EMPLOYEE_BRANCH_ASSIGNMENTS : member
  BRANCHES ||--o{ EMPLOYEE_BRANCH_ASSIGNMENTS : staffed_by
```

Every EmployeeProfile belongs to one User and a User can have zero or one employee profile. A department and position may be unassigned; each current profile has at most one of each. A manager can have many direct reports and each employee has zero or one manager. Each employee has employment change history and branch-assignment history. An assignment joins one employee and one branch.

The permission relationship is intentionally not drawn as an FK between EmployeeBranchAssignment and UserRoleAssignment: both relate through EmployeeProfile → User and Branch. EmployeeBranchAssignment records operational membership; Phase 4.2 UserRoleAssignment records authority. A valid branch-scoped grant should require active employment and active membership under the approved policy. Membership, title, or reporting relation never grants a role.

## 3. Branch, schedules, and lifecycle

```mermaid
erDiagram
  BRANCHES ||--o{ BRANCH_WORKING_HOURS : weekly_schedule
  BRANCHES ||--o{ BRANCH_SPECIAL_HOURS : date_overrides
  BRANCHES ||--o{ BRANCH_STATUS_HISTORY : lifecycle_changes
  USERS o|--o{ BRANCH_STATUS_HISTORY : changes
  USERS o|--o{ BRANCH_SPECIAL_HOURS : authors
  BRANCHES o|--o{ CUSTOMER_PROFILES : preferred_by
```

One Branch owns zero or many weekly periods, special-date overrides, and status events. Each schedule/exception/history row belongs to exactly one Branch. An actor may be absent only for controlled system/import events. CustomerProfile's optional preferred branch does not represent cart/order selection.

## Cross-domain dependencies

Phase 4.2 entities reused by exact name: `User`, `UserRoleAssignment`, and safe Identity `SecurityEvent`/future central audit contracts. No Phase 4.2 entity is duplicated. Future Catalog may store branch-scoped publication/configuration; Inventory owns stock and movement; Procurement owns purchasing; Production owns preparation/capacity; Sales/Cart/Orders own current branch selection and immutable order/recipient snapshots; Finance owns branch-attributed payment/cash evidence; Fulfillment owns delivery/pickup, service zones, fees, slots, and capacity; Loyalty and Notifications own their respective records. Those tables and rules are not finalized here.

Orders preserve confirmed branch and delivery details even if Branch, CustomerAddress, or CustomerProfile changes later. A Branch archival must therefore RESTRICT-delete source references while historical domains retain their own snapshots.
