# Identity and Authorization ER Diagrams

> **Status: Proposed conceptual ERD.** Entities in UPPER_SNAKE_CASE are the 20 proposed Identity/Authorization tables. BRANCHES, CUSTOMER_PROFILES, EMPLOYEE_PROFILES, and central audit belong to separately proposed domains and are not created here.

## 1. Principal, credentials, sessions, verification, MFA, security events

```mermaid
erDiagram
  USERS ||--o{ USER_IDENTIFIERS : identifies
  USERS ||--o| USER_CREDENTIALS : authenticates_with
  USERS ||--o{ USER_SESSIONS : opens
  USER_SESSIONS ||--o{ REFRESH_TOKENS : rotates
  REFRESH_TOKENS o|--o| REFRESH_TOKENS : predecessor
  USERS ||--o{ EMAIL_VERIFICATION_TOKENS : owns
  USER_IDENTIFIERS ||--o{ EMAIL_VERIFICATION_TOKENS : targets
  USERS ||--o{ PHONE_VERIFICATION_CHALLENGES : owns
  USER_IDENTIFIERS ||--o{ PHONE_VERIFICATION_CHALLENGES : targets
  USERS ||--o{ PASSWORD_RESET_TOKENS : owns
  USER_IDENTIFIERS ||--o{ PASSWORD_RESET_TOKENS : targets
  USERS ||--o{ MFA_METHODS : enrolls
  USERS ||--o{ MFA_RECOVERY_CODES : owns
  USERS o|--o{ SECURITY_EVENTS : actor
  USERS o|--o{ SECURITY_EVENTS : subject
  USER_SESSIONS o|--o{ SECURITY_EVENTS : context
  BRANCHES o|--o{ SECURITY_EVENTS : optional_scope
  USERS ||--o| CUSTOMER_PROFILES : may_link_to
  USERS ||--o| EMPLOYEE_PROFILES : may_link_to
```

**Cardinality:** Each credential belongs to exactly one user; a user has zero or one local password credential. A user has zero or many identifiers, sessions, verification/recovery records, MFA methods, recovery codes, and security events. Each session has zero or many refresh-token generations. Each verification/reset proof references exactly one user and one target identifier, which must belong to that user. Each security event has zero or one actor, subject, session, and branch context.

The profile links refer to the separately proposed CustomerProfile and EmployeeProfile tables in [Phase 4.3](../customers-employees-branches/README.md). Identity owns neither table. A person may have both profiles.

## 2. RBAC, branch scope, and employee invitations

```mermaid
erDiagram
  ROLES ||--o{ ROLE_PERMISSIONS : includes
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted_through
  USERS ||--o{ USER_ROLE_ASSIGNMENTS : receives
  ROLES ||--o{ USER_ROLE_ASSIGNMENTS : assigned
  BRANCHES o|--o{ USER_ROLE_ASSIGNMENTS : optional_scope
  USERS ||--o{ EMPLOYEE_INVITATIONS : invited_by
  USERS o|--o{ EMPLOYEE_INVITATIONS : accepted_by
  EMPLOYEE_INVITATIONS ||--|{ EMPLOYEE_INVITATION_GRANTS : requests
  ROLES ||--o{ EMPLOYEE_INVITATION_GRANTS : intended_role
  BRANCHES o|--o{ EMPLOYEE_INVITATION_GRANTS : optional_scope
```

**Cardinality:** A role and permission are related through many historical RolePermission rows; at most one active row per pair. Users and roles are many-to-many through historical UserRoleAssignment rows. Each active assignment is either business-wide with no branch or branch-scoped with exactly one Organization Branch reference proposed in [Phase 4.3](../customers-employees-branches/README.md). One invitation may contain one or more intended role/scope grants; each grant has one role and, for BRANCH scope, one branch. The inviter is required; the accepting user is optional until accepted.

## 3. Versioned documents and consent evidence

```mermaid
erDiagram
  LEGAL_DOCUMENTS ||--o{ LEGAL_DOCUMENT_VERSIONS : versions
  USERS ||--o{ USER_CONSENTS : makes
  LEGAL_DOCUMENT_VERSIONS ||--o{ USER_CONSENTS : evidenced_by
```

Each consent event references exactly one user and one exact language/version of the document shown. Documents and published versions are retained; consent decisions append new events rather than overwriting old decisions.

## Boundary notes

- Mermaid edges represent candidate FK/cardinality intent, not installed tables or a validated Prisma graph.
- Branches is owned by Organization; customer_profiles by Customer Management; employee_profiles by Organization. Their proposed identifiers and lifecycle are documented in [Phase 4.3](../customers-employees-branches/README.md); the diagrams here retain them as external to the 20 Identity/Authorization entities.
- No branch_id is attached to a user principal. Branch scope lives on assignments/invitation grants and is resolved server-side.
- No tenant/business_id node or tenant relation exists. BUSINESS scope is implicit in the approved single-business topology.
- SecurityEvent is the Identity-owned source event. A future Audit/Analytics module may consume a contract; no duplicate AuditLog FK/table is added.
- Exact relationship deletion policies, composite FKs, and partial uniqueness are detailed in [constraints and indexes](constraints-and-indexes.md).
