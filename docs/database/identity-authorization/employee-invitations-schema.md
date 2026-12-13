# Employee Invitations

> **Status: Proposed.** No employee onboarding flow, invitation expiry, or role grant catalogue has been approved. Organization owns Employee profile details in Phase 4.3.

## Entity: EmployeeInvitation → employee_invitations

**Purpose / owner:** Single-use invitation to an employee identity, owned by Identity and Access. It captures the invited address and intended scoped grants without creating the Organization Employee profile.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Invitation identity. |
| `invited_email_canonical` | `invitedEmailCanonical` | `text` | NOT NULL | Case-insensitive normalized target email; sensitive PII. |
| `invited_email_display` | `invitedEmailDisplay` | `text` | NULL | Optional display spelling, minimized. |
| `invitation_token_hash` | `invitationTokenHash` | `bytea` | NOT NULL UNIQUE | One-way verifier of high-entropy secret; raw invitation token is sent once and never stored. |
| `invitation_status` | `invitationStatus` | `text` | NOT NULL | PENDING, ACCEPTED, REVOKED, EXPIRED; check constrained. |
| `invited_by_user_id` | `invitedByUserId` | `uuid` | NOT NULL FK → users.id | Inviting actor. |
| `accepted_by_user_id` | `acceptedByUserId` | `uuid` | NULL FK → users.id | Existing or newly created principal that accepted; must have verified invited email. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Creation time. |
| `expires_at` | `expiresAt` | `timestamptz` | NOT NULL | Explicit deadline; lifetime TBD. |
| `accepted_at` | `acceptedAt` | `timestamptz` | NULL | Single acceptance instant. |
| `revoked_by_user_id` | `revokedByUserId` | `uuid` | NULL FK → users.id | Revoking actor. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation time. |
| `replaced_by_invitation_id` | `replacedByInvitationId` | `uuid` | NULL self-FK | Newer invitation that superseded this one. |

**Keys/actions:** PK id; inviter, acceptor, revoker FKs and replacement self-FK use ON DELETE RESTRICT. No cascade deletion.

**Constraints/indexes:** Unique token hash; candidate partial unique invited_email_canonical WHERE invitation_status = PENDING (one current invitation per canonical address/business). Expired invitations must transition to EXPIRED before another pending invite is inserted. A check pairs ACCEPTED status with accepted_at and accepted_by; REVOKED with revoked_at. Index invited_by_user_id, invitation_status, created_at; index expiry for cleanup/review.

## Entity: EmployeeInvitationGrant → employee_invitation_grants

**Purpose / owner:** One role/scope intended by an invitation. This explicit child prevents a single role column on the invitation and lets one invite hold multiple proposed grants.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Grant-request row. |
| `invitation_id` | `invitationId` | `uuid` | NOT NULL FK → employee_invitations.id | Parent invitation. |
| `role_id` | `roleId` | `uuid` | NOT NULL FK → roles.id | Intended role. |
| `scope_type` | `scopeType` | `text` | NOT NULL | BUSINESS or BRANCH. |
| `branch_id` | `branchId` | `uuid` | NULL; future FK → branches.id | Required for BRANCH and absent for BUSINESS. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Intent captured at invitation creation. |

**Keys/actions:** PK id; FKs to invitation/role and future Branch use ON DELETE RESTRICT. Invitation is retained as grant evidence after acceptance/revocation.

**Constraints/indexes:** Check scope_type/branch_id nullability and validate scope against role scope_policy before insert and again at acceptance. Partial unique indexes prevent duplicate BUSINESS grant pairs and duplicate BRANCH grant triples inside one invitation. These indexes may require custom SQL. Index invitation_id for acceptance and role_id for grant-authority review.

## Acceptance and security workflow

At creation, verify inviter's active account, role-grant authority for every requested role/scope, branch eligibility, system-role protection, and approval requirement. Persist invitation plus grants in one transaction. Deliver only after commit through a future approved email adapter; no provider or delivery table is selected here.

At acceptance, lock the invitation and re-check PENDING state, expiry, token verifier, and active intended roles. Require a verified email identifier whose canonical value equals the invitation target. Revalidate grant authority/policy because a grantor may lose authority while an invite is pending. In one transaction, create or match the principal without merging an unverified account, record acceptance, and create UserRoleAssignment rows with correct approver/grantor provenance. A duplicate email or concurrent acceptance must yield one committed result.

Identity records the principal and grant. Organization owns the employee profile; a later application contract creates that record without Identity importing or owning the Employee persistence model. If future requirements demand atomic employee creation, Phase 4.3 must design that same-database use-case boundary without reversing ownership.

Revocation/expiry changes invitation state and leaves evidence. Resending should rotate the secret by revoking/replacing the old invitation and issuing a new row; do not email the same stored credential again. Invitation role changes require a new approval/history row or replacement invitation, not mutation after issue.

**Sensitivity/trace:** Invited email, role/branch request, token verifier. Raw token never enters DB/logs. FR-ORG-003; NFR-SEC-001/003, NFR-DATA-001; OQ-ORG-003/004, OQ-ADM-001, OQ-ID-001/002, OQ-AUD-001/002, OQ-DATA-001.

## Open design choices

The source docs do not define invitation eligibility, expiry, resend timing, employee onboarding, second approval, or whether an existing customer can also be an employee. The model can attach staff roles to the same User principal while separate profiles preserve domain ownership; the owner must approve those policies before implementation.
