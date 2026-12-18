# Customers, Employees and Branches ? final review ERD partition

This partition consolidates the Mermaid diagrams from the existing Phase 4.3 source document. The phase source remains the detailed domain reference. The final review's canonical entity and relationship registries index the whole design. Cross-domain edges are owner references and coordination contracts; they do not grant shared write access.

Source: [phase README](../../customers-employees-branches/README.md) and [phase ERD](../../customers-employees-branches/customers-employees-branches-erd.md). Update the source and this review partition together after an accepted change.

```mermaid
erDiagram
  USERS ||--o| CUSTOMER_PROFILES : has_optional_profile
  BRANCHES o|--o{ CUSTOMER_PROFILES : preferred_by
  CUSTOMER_PROFILES ||--o{ CUSTOMER_ADDRESSES : saves
```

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

```mermaid
erDiagram
  BRANCHES ||--o{ BRANCH_WORKING_HOURS : weekly_schedule
  BRANCHES ||--o{ BRANCH_SPECIAL_HOURS : date_overrides
  BRANCHES ||--o{ BRANCH_STATUS_HISTORY : lifecycle_changes
  USERS o|--o{ BRANCH_STATUS_HISTORY : changes
  USERS o|--o{ BRANCH_SPECIAL_HOURS : authors
  BRANCHES o|--o{ CUSTOMER_PROFILES : preferred_by
```
