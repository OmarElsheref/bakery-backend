# Delivery agents schema

`DeliveryAgent` is an operational profile that references an existing EmployeeProfile and User; it must not duplicate credentials, RBAC roles, branch employment, or personal data. Agent eligibility is checked against active `EmployeeBranchAssignment`, branch mode/capability, and Identity's scoped permissions. A position title alone is not authorization.

Suggested operational fields are agent ID, employee-profile reference, operational availability/status, optional license/training reference where an approved requirement exists, and created/updated audit facts. Keep sensitive documents in controlled media references with explicit retention. A delivery partner model is not assumed; if external contractors are later permitted, define a typed identity boundary instead of allowing nullable employee IDs with ambiguous ownership.

Assignment records carry the actual agent, assigning actor, branch, time and reason. Availability is a current projection; assignment history is append-only. OQ-FUL-003, OQ-ORG-003/004 and OQ-AUD/DATA decisions govern eligibility, retention and data collection.
