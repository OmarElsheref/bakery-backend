# Identity and Authorization Constraints and Indexes

> **Status: Proposed.** SQL is illustrative documentation only. Partial indexes, some checks, and composite self-FKs may require custom SQL migrations. No migration has been created or validated.

**Phase 5.6.1 overlay:** For the eight foundation models only, the owner approved named PK/FK/unique/NOT NULL/CHECK/partial-unique and justified-index enforcement, plus RESTRICT referential actions. Use custom SQL for checks and partial uniqueness when required; do not automatically enable Prisma preview behavior. Exact state predicates, status values and actor/time checks remain open. Canonical rules are in the [final foundation specification](../final-review/foundation-schema-final-specification.md).

## Constraint design principles

Use DB constraints for local durable facts and uniqueness that must survive concurrent writers. Use application transactions for cross-row authorization, actor authority, time-dependent status, and external-domain decisions that a normal CHECK cannot prove. Enforce the same rule at request validation for clear bilingual errors; map unique/FK/check failures to safe API errors without leaking identifiers or SQL.

All PKs are UUID candidates. Use explicit FK actions. For principal, credential, token, consent, role, grant, branch, and audit evidence, prefer RESTRICT so deletion cannot erase dependent history. Archival/anonymization is a lifecycle state; controlled retention is a separate reviewed operation.

## Core row checks

| Entity group | Proposed database invariant |
| --- | --- |
| users | account_status in candidate closed set; preferred_language is en/ar; authorization_version > 0. |
| user_identifiers | identifier_kind is EMAIL/PHONE; phone canonical value matches E.164 form; VERIFIED has verified_at. Email canonicalization is computed by reviewed application code before persistence. |
| credentials/MFA | Positive version counters; active TOTP method has encrypted seed and key version; seed is never plaintext. |
| sessions/tokens | Expiry is after issue/create time; idle expiry never exceeds absolute session expiry; state timestamps agree; refresh expiry is capped to session deadline in the same transaction. |
| role/permission catalogue | Unique canonical lowercase codes; status/deprecation timestamps agree; backend controls permission definitions. |
| user role and invite grants | Scope is BUSINESS with NULL branch_id or BRANCH with non-NULL branch_id; branch existence is a future FK. Role's allowed scope is checked in the use case because it is another row. |
| consent/security events | Consent language is en/ar; decision/purpose mapping follows approved legal policy; event codes/results are backend-controlled and metadata allowlisted. |

Do not create a CHECK that calls a volatile time function such as `now()`. Expiration is checked in the transaction/query and transitioned to EXPIRED when a new active token/invitation must be issued.

## Conditional uniqueness and PostgreSQL NULL behavior

PostgreSQL's ordinary UNIQUE treats NULL values as distinct. Therefore one unique tuple (user_id, role_id, scope_type, branch_id) can permit several BUSINESS assignments whose branch_id is NULL. The proposed alternative is two conditional indexes:

```sql
-- Illustrative only; custom migration candidates, not executable phase output.
CREATE UNIQUE INDEX uq_user_role_assignment_active_business
  ON user_role_assignments (user_id, role_id)
  WHERE scope_type = 'BUSINESS' AND assignment_status = 'ACTIVE';

CREATE UNIQUE INDEX uq_user_role_assignment_active_branch
  ON user_role_assignments (user_id, role_id, branch_id)
  WHERE scope_type = 'BRANCH' AND assignment_status = 'ACTIVE';
```

The same history-safe pattern is proposed for RolePermission (active role/permission pair), one active login-enabled identifier per kind/canonical value, one active primary identifier per user/kind, one active challenge per target/purpose, one active reset token per user, one active refresh token per session, one pending invitation per canonical email, and one current legal version per document/language. Each predicate is documented in the entity specification.

Example identity indexes:

```sql
-- Canonical email/phone uniqueness only while an identifier is login-enabled.
CREATE UNIQUE INDEX uq_user_identifiers_active_login
  ON user_identifiers (identifier_kind, canonical_value)
  WHERE login_enabled = true AND retired_at IS NULL;

CREATE UNIQUE INDEX uq_user_identifiers_primary_per_kind
  ON user_identifiers (user_id, identifier_kind)
  WHERE is_primary = true AND retired_at IS NULL;
```

OQ-ID-002 still decides whether phone values may be shared and whether they support login. Contact-only phone rows may be shared under this model; a login-enabled phone must resolve unambiguously. An unverified pending email reserves the normalized login value so two users cannot race to claim it.

Partial unique indexes preserve old REVOKED/CONSUMED/EXPIRED rows and allow a later new active generation. Before creating a new token or invitation, explicitly transition the old ACTIVE/PENDING row if it has expired. Do not filter a partial index on `expires_at > now()`; that is not an immutable predicate.

## Explicit scope check example

```sql
-- Documentation example, incomplete by design.
ALTER TABLE user_role_assignments
  ADD CONSTRAINT ck_user_role_assignments_scope_branch
  CHECK (
    (scope_type = 'BUSINESS' AND branch_id IS NULL) OR
    (scope_type = 'BRANCH' AND branch_id IS NOT NULL)
  );
```

The CHECK proves only the row shape. It does not prove target branch validity, role scope policy, grantor authority, current employee status, or active branch membership. The Branch/EmployeeBranchAssignment targets are proposed in [Phase 4.3](../customers-employees-branches/README.md); an application authorization transaction must address the cross-row invariants.

## Refresh-token chain constraints

- Unique token verifier; never index/query by raw token.
- At most one ACTIVE refresh row per session using a custom partial unique index.
- Parent token belongs to the same session using composite FK (session_id, parent_token_id) referencing (session_id, id); enforce one child per parent.
- Rotation locks the old token and session, consumes conditionally, inserts successor, and commits once. A consumed-token replay revokes the family/session per reviewed policy.
- A CHECK cannot ensure successor expiry is earlier than another table's absolute expiry. The rotation transaction computes the minimum of now plus refresh lifetime and session.absolute_expires_at.

## Last Super Admin and protected catalogue rules

“At least one active Super Admin remains” is an aggregate cross-row invariant; PostgreSQL CHECK cannot guarantee it. Use the common role-row lock protocol in [scoped authorization](scoped-authorization-schema.md) for all grant/revoke/archive and account suspension/deactivation writers. Recount active business-scoped assignments joined to active users before commit. Restrict write access so no alternate writer bypasses that protocol.

An is_protected boolean does not prevent a privileged SQL update. Use restricted DB roles, backend checks, and controlled catalogue releases for system roles/permissions. A self-grant CHECK can block an actor directly assigning their own user_id, but does not replace authorization checks: an actor might grant another principal who then grants the first.

## Query-driven indexes

| Query/use case | Candidate index |
| --- | --- |
| Login lookup | Unique partial (identifier_kind, canonical_value) for login-enabled, non-retired rows. |
| User identifiers/verification | (user_id, identifier_kind, retired_at); proof token hash is independently unique. |
| User device sessions | (user_id, session_status, created_at DESC), plus partial active listing only if measured. |
| Session family rotation/review | Unique active session_id partial index; (session_id, issued_at). |
| Token consumption | Unique token_hash; no redundant lookup index. |
| Effective authorization | Active assignments by (user_id, scope_type, branch_id); active role-permission rows by (role_id, permission_id). |
| Permission impact/catalogue | (permission_id, grant_status); unique permission_code; (group_code, permission_status) only for real admin queries. |
| Invitation accept/list | Unique token hash; pending canonical email; (invited_by_user_id, invitation_status, created_at DESC). |
| Consent evidence | (user_id, consent_purpose, occurred_at DESC); (legal_document_version_id, occurred_at). |
| Security investigation | Separate measured indexes on subject/time, actor/time, event-code/time. Avoid broad JSON indexing. |

PK/UNIQUE constraints already create indexes. PostgreSQL does not automatically index every FK referencing column; add one when joins, parent changes/deletes, or investigation queries require it. Avoid speculative indexes on every status, metadata, or timestamp. Measure plans/write cost with representative data later.

## Prisma representation limitations

Check the selected Prisma version/provider for partial unique indexes, CHECK constraints, expression indexes, advanced operator classes, composite self-FKs, and scope checks. Preserve custom SQL with migration history and verify the PostgreSQL catalog/schema drift. Do not claim these features are executable merely because a fragment resembles Prisma syntax.

## References

- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)
- [PostgreSQL partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html)
- [PostgreSQL unique indexes](https://www.postgresql.org/docs/current/indexes-unique.html)
- [Phase 4.1 constraints and indexes](../constraints-and-indexes.md)
