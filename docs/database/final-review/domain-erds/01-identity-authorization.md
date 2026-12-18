# Identity and Authorization ? final review ERD partition

This partition consolidates the Mermaid diagrams from the existing Phase 4.2 source document. The phase source remains the detailed domain reference. The final review's canonical entity and relationship registries index the whole design. Cross-domain edges are owner references and coordination contracts; they do not grant shared write access.

Source: [phase README](../../identity-authorization/README.md) and [phase ERD](../../identity-authorization/identity-authorization-erd.md). Update the source and this review partition together after an accepted change.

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

```mermaid
erDiagram
  LEGAL_DOCUMENTS ||--o{ LEGAL_DOCUMENT_VERSIONS : versions
  USERS ||--o{ USER_CONSENTS : makes
  LEGAL_DOCUMENT_VERSIONS ||--o{ USER_CONSENTS : evidenced_by
```
