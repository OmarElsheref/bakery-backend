# Support assignments

SupportAssignment is assignment history, not a mutable employee membership. Fields: UUID PK; ticket_id uuid; employee_profile_id uuid; assigned_by_user_id uuid; branch_id uuid nullable; assignment_state ACTIVE/RELEASED; assigned_at/released_at timestamptz; reason code; operation key. One active assignment per ticket is a candidate partial unique index; reassignment atomically closes prior assignment and appends a new row.

Validate employee employment/branch eligibility through Organization and staff authorization through Identity RBAC. Assignment does not grant permissions. A staff member can see only authorized tickets according to role, branch, and customer data scope. Reassignment/claim operations use optimistic row version or lock and an idempotency key to prevent lost updates.

SupportStatusHistory separately records state transitions; assignment is not a status. No agent leaderboard, workforce scheduling, or performance scoring is implied.

**Trace:** FR-ENG-003 PROPOSED; BR-ORG-003 PROPOSED; OQ-ORG-003/004, OQ-ADM-001, OQ-AUD-002 OPEN.
