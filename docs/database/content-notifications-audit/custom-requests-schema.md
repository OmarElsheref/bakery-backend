# Custom creation requests

## CustomRequest

Stable record for one customer brief, table custom_requests. Proposed fields:

| Field | Type | Nullability and purpose |
|---|---|---|
| id | uuid PK | UUIDv7 candidate |
| request_number | varchar(32) | NOT NULL, unique human-readable identifier; sequence/format is operationally open |
| customer_profile_id | uuid FK | NOT NULL; CustomerProfile owner, RESTRICT |
| preferred_branch_id | uuid FK | NULL until branch selection is resolved |
| occasion_code / creation_type | varchar(80) | nullable controlled codes, not arbitrary executable rules |
| requested_servings | integer | NULL; positive when supplied |
| requested_local_date / requested_local_time | date / time | NULL as requested wall-clock values |
| requested_timezone | varchar(100) | IANA name required when local time supplied |
| fulfillment_preference | text | NULL; delivery/pickup is not a promise |
| indicative_budget_amount / currency | numeric(12,2) / char(3) | both NULL or both present; not accepted price |
| assigned_employee_id | uuid FK | NULL; EmployeeProfile, RESTRICT |
| current_version_id | uuid FK | nullable pointer to latest customer/staff-approved brief |
| workflow_state | text | NOT NULL projection of lifecycle/history |
| created_at / updated_at / closed_at | timestamptz | UTC facts |

Detailed flavors, design notes, dietary statements, and customer budget live in CustomRequestVersion snapshots, not mutable, unversioned columns. Allergen-related notes are customer-provided risk information only; they never guarantee allergen safety. Minimize sensitive detail and restrict staff visibility.

One customer owns many requests; one branch/employee may be referenced by many requests. Foreign keys are RESTRICT. Request number is unique even after closure. Customer APIs derive customer_profile_id from authenticated identity and ignore caller-selected ownership. See [brief versions](custom-request-versions.md) and [lifecycle](custom-request-lifecycle.md).

**Trace:** FR-CUSTOM-001 DESIGN_DERIVED; FR-CUSTOM-002 PROPOSED; BR-CUS-001 PROPOSED; OQ-CUSTOM-001..004 and OQ-ORG-004 OPEN.
