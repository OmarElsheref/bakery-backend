# Canonical data dictionary

## Phase 5.6.1 foundation approval overlay

Owner approval of FS-001–FS-018 applies to the bounded eight-model foundation and the explicit requirements in the [final specification](foundation-schema-final-specification.md). This dictionary remains a source-preserving index of all 327 logical candidates; it is not a blanket approval of those entries. For the foundation rows, use the final specification for the approved field boundary, `TIMESTAMPTZ(3)`, DB-generated UUIDv7 direction and bilingual changes: `Branch.nameAr`, `Role.displayNameAr`, and `Permission.descriptionAr` are required; bilingual descriptions otherwise remain optional where source says so. Candidate status values and unapproved defaults remain open. `UserIdentifier` is the sole email/phone source; no full name or contact is added to `User`.

This consolidates field, type, key, constraint, lifecycle and privacy declarations as stated in Phase 4.2-4.11 dictionaries. It does not infer omitted nullability, defaults, precision, or retention.

## Shared type and naming baseline

| Concern | Candidate convention | Unresolved gate |
|---|---|---|
| IDs | PostgreSQL UUID; DB-generated UUIDv7 for approved foundation only | Foundation direction approved conditionally; other entity generator details remain open. |
| Names | Singular Prisma model, plural snake_case tables/columns, mapped fields | Normalize source discrepancies before schema authoring. |
| Money | Exact NUMERIC plus explicit currency | OQ-FIN-001/002: currency, precision, scale, rounding and tax. |
| Quantities | Exact NUMERIC with UOM | OQ-INV-002/006: per-domain precision/conversion. |
| Time | Foundation instants use `timestamptz(3)` and DB-owned timestamps; local schedules use IANA zone | Foundation precision/update strategy approved; other timestamps, DST and default policy remain open. |
| JSONB | Bounded, validated metadata only | Never replaces FK or searchable invariant. |
| FKs | Explicit relations; RESTRICT for history by default | Cross-domain constraints wait for migration order. |
| Retention | Per-owner, purpose and legal hold | OQ-DATA-001; no duration inferred. |

## Entity field declarations

Each row preserves source wording. Grouped declarations such as actor/timestamp pairs do not assert individual nullability/defaults. Where the original dictionary is abbreviated, the canonical column-level definition remains a blocker recorded in findings.

## 4.2 ? Identity and Authorization

### User (users)

- Registry ID: ENT-001; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | User → users | Identity: common authentication principal | account_status text; preferred_language varchar(2); authorization_version integer; last_successful_login_at timestamptz; created_at/updated_at timestamptz | Future Customer/Employee profiles each reference users.id; no profile fields here | PK id; checks for status/language/version; status+created query only if measured | Active/suspended/deactivated/anonymized; personal principal ID. FR-ID-004..007, FR-ORG-003, OQ-ID-006/007
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### UserIdentifier (user_identifiers)

- Registry ID: ENT-002; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | UserIdentifier → user_identifiers | Identity: exact email/phone login/contact address | user_id uuid; identifier_kind text; canonical_value/display_value text; login_enabled/is_primary boolean; verification_state text; verified_at/retired_at timestamptz; identifier_revision integer | many-to-one User, ON DELETE RESTRICT; verification proofs reference exact identifier row | Partial unique login key (kind, canonical_value) while login-enabled/not retired; one active primary per user/kind; lookup by user/kind | PII and login identifier; immutable-on-change preferred. FR-ID-001..003/006/007, OQ-ID-001/002/005
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### UserCredential (user_credentials)

- Registry ID: ENT-003; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | UserCredential → user_credentials | Identity: local password verifier | user_id uuid; password_hash text; hash_format_version smallint; credential_version integer; password_changed_at/created_at/updated_at timestamptz | optional one-to-one User, ON DELETE RESTRICT | unique user_id; positive version checks; no index on verifier | Critical secret; change/reset revokes sessions. FR-ID-001..003/007, NFR-SEC-002, OQ-ID-006
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### UserSession (user_sessions)

- Registry ID: ENT-004; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | UserSession → user_sessions | Identity: revocable authenticated device session | user_id uuid; credential_version_at_creation integer; session_status text; remember_me boolean; created/last_activity/idle_expires/absolute_expires/revoked timestamptz; reason text; device/client summary; optional inet address | many-to-one User, ON DELETE RESTRICT; one-to-many RefreshToken; SecurityEvent may reference | index user/status/created; optional status/absolute expiry; time/state checks | Personal network/device data; multiple sessions supported. FR-ID-002/006/007, OQ-ID-004/007
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### RefreshToken (refresh_tokens)

- Registry ID: ENT-005; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | RefreshToken → refresh_tokens | Identity: one refresh-token generation and replay evidence | session_id uuid; parent_token_id uuid; token_hash bytea; token_status text; issued/expires/consumed/revoked/reuse timestamptz | many-to-one UserSession; self-parent within same session | unique token_hash; partial unique active session; composite self-FK and unique parent; session/time index | High-entropy verifier only; raw token absent. NFR-SEC-002, OQ-ID-004/007
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### EmailVerificationToken (email_verification_tokens)

- Registry ID: ENT-006; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | EmailVerificationToken → email_verification_tokens | Identity: one-use email proof | user_id/user_identifier_id uuid; token_hash bytea; token_status text; issued/expires/consumed/revoked timestamptz | User and exact UserIdentifier FKs, RESTRICT | unique token hash; partial unique active proof per identifier; user/issued index | Proof is consumed/revoked/expired; resend policy TBD. FR-ID-001/002/006/007, OQ-ID-001/005/008
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### PhoneVerificationChallenge (phone_verification_challenges)

- Registry ID: ENT-007; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | PhoneVerificationChallenge → phone_verification_challenges | Identity: bounded OTP challenge | user_id/user_identifier_id uuid; purpose text; otp_verifier bytea; key_version text; status text; attempt_count/max_attempts smallint; issued/expires/consumed/revoked timestamptz | User and exact phone UserIdentifier FKs, RESTRICT | one active challenge per identifier/purpose partial unique; attempt/state checks; user/time index | OTP HMAC, never plaintext; key external. FR-ID-001/002/006/007, OQ-ID-002/008/009
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### PasswordResetToken (password_reset_tokens)

- Registry ID: ENT-008; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | PasswordResetToken → password_reset_tokens | Identity: one-use recovery proof | user_id/email_identifier_id uuid; token_hash bytea; status text; issued/expires/consumed/revoked timestamptz | User and exact email UserIdentifier FKs, RESTRICT | unique token hash; one active token per user partial unique; user/issued index | High-entropy verifier; successful reset increments credential version/revokes sessions. FR-ID-003/007, OQ-ID-003/007/008/009
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### MfaMethod (mfa_methods)

- Registry ID: ENT-009; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | MfaMethod → mfa_methods | Identity: enrolled authenticator factor | user_id uuid; method_type/status text; label varchar; encrypted TOTP seed bytea; key version text; enrollment/activation/revocation timestamptz; last TOTP step bigint | many-to-one User, RESTRICT; one-to-many recovery codes only by user set | user/status lookup; state/secret checks; conditional time-step update | TOTP seed encrypted with external key; MFA mandate TBD. OQ-ID-006/007, OQ-AUD-001
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### MfaRecoveryCode (mfa_recovery_codes)

- Registry ID: ENT-010; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | MfaRecoveryCode → mfa_recovery_codes | Identity: single-use recovery-code verifier | user_id/recovery_set_id uuid; code_verifier bytea; created/used/revoked timestamptz | many-to-one User, RESTRICT | unique verifier; user/set/used lookup | Plaintext shown once, verifier only; OQ-ID-006/007, OQ-AUD-001/002
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### Role (roles)

- Registry ID: ENT-011; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | Role → roles | Identity: named permission bundle | role_code varchar; bilingual display/description; is_system/is_protected boolean; scope_policy/status text; based_on_role_id/created_by uuid; created/updated/archived timestamptz | self-reference for clone provenance; creator User; assignment/permission child rows | unique role_code; status/code listing as measured; no hard deletion after references | Protected/archived; initial role list not approved. OQ-ORG-003/004, OQ-ADM-001
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### Permission (permissions)

- Registry ID: ENT-012; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 | Permission → permissions | Identity: backend-owned capability catalogue | permission_code/resource/action/group codes; descriptions en/ar; status; is_protected; created/deprecated timestamptz | one-to-many RolePermission; referenced permissions restricted from deletion | unique permission_code; checks code parts/status; group/status catalogue query | Backend release changes only; deprecated history retained. NFR-SEC-001/003, OQ-ORG-004
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### RolePermission (role_permissions)

- Registry ID: ENT-013; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 | RolePermission → role_permissions | Identity: explicit role-to-permission grant history | role_id/permission_id/granted_by/approved_by uuid; status; granted/approved/revoked timestamptz; reason text | Role and Permission FKs plus actor FKs, RESTRICT | partial unique active role/permission; indexes by role/status and permission/status | Revoke then add a new row on regrant. OQ-ORG-004, OQ-AUD-001/002
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### UserRoleAssignment (user_role_assignments)

- Registry ID: ENT-014; owner: Identity and Authorization; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 | UserRoleAssignment → user_role_assignments | Identity: historical user role and scope grant | user_id/role_id/branch_id and grant/approve/revoke actors uuid; scope/status text; effective/expires/approved/revoked timestamptz; reason | User/Role and actor FKs RESTRICT; future Branch FK RESTRICT | two partial uniques separating BUSINESS null-branch from BRANCH; scope/status/time checks; indexes by user, role, branch | Retain grant/revoke history; no cross-tenant key. FR-ORG-003, NFR-SEC-001/003, OQ-ORG-003/004
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### EmployeeInvitation (employee_invitations)

- Registry ID: ENT-015; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 | EmployeeInvitation → employee_invitations | Identity: one-time staff invitation | canonical/display email; token_hash bytea; status; inviter/acceptor/revoker/replacement IDs; created/expires/accepted/revoked timestamptz | User FKs and self replacement FK, RESTRICT | unique token hash; one PENDING invite per canonical email partial unique; inviter/status/created index | Secret verifier and invitee PII; accepted role grants retained. OQ-ORG-003/004, OQ-ADM-001
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### EmployeeInvitationGrant (employee_invitation_grants)

- Registry ID: ENT-016; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 | EmployeeInvitationGrant → employee_invitation_grants | Identity: role/scope intended by invitation | invitation_id/role_id/branch_id uuid; scope text; created_at timestamptz | Invitation/Role and future Branch FKs, RESTRICT | separate partial unique business pair and branch triple; scope check; invitation lookup | Revalidate authority at accept; OQ-ORG-003/004, OQ-AUD-002
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### LegalDocument (legal_documents)

- Registry ID: ENT-017; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 | LegalDocument → legal_documents | Legal/Identity: stable policy concept | document_code/kind/status; created/archived timestamptz | one-to-many versions | unique document_code; status checks; archive not delete | Content concept has no personal data. FR-ID-001/007, OQ-ID-005
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### LegalDocumentVersion (legal_document_versions)

- Registry ID: ENT-018; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 | LegalDocumentVersion → legal_document_versions | Legal/Identity: immutable language-specific text version | legal_document_id uuid; version_label; language_code; content_body text; content_sha256 bytea; published/effective/superseded/created timestamptz | many-to-one LegalDocument; one-to-many UserConsent | unique document/version/language; one current version per document/language partial unique; effective interval checks | Published text immutable. FR-ID-001/007, OQ-ID-005/DATA-001
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### UserConsent (user_consents)

- Registry ID: ENT-019; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 | UserConsent → user_consents | Legal/Identity: append-only consent/acceptance decision | user_id/legal_document_version_id uuid; purpose/decision/capture_method text; occurred_at timestamptz; language_code; optional request_id uuid | User and exact version FKs, RESTRICT | indexes user/purpose/time and version/time; no mutable current boolean | Personal/legal evidence; withdrawal is new event; retention TBD. FR-ID-001/007, NFR-SEC-004, OQ-ID-005/DATA-001
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

### SecurityEvent (security_events)

- Registry ID: ENT-020; owner: Identity and Authorization; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 | SecurityEvent → security_events | Identity: append-only authentication/authorization evidence | event_code/result text; occurred_at; optional actor/subject/session/branch/request IDs; safe_metadata jsonb | optional User/session/future Branch references, no central AuditLog FK | indexes subject/time, actor/time, event/time; safe metadata is not broadly indexed | No secrets or request payloads; restricted append-only retention. FR-AN-002, NFR-SEC-003/004, NFR-LOG-002, OQ-AUD-001/002
- Full source: [identity-authorization/entity-dictionary.md](../identity-authorization/entity-dictionary.md).

## 4.3 ? Customers, Employees and Branches

### CustomerProfile (customer_profiles)

- Registry ID: ENT-021; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | CustomerProfile → customer_profiles | Customer Management link to User; optional preferred Branch. id, user_id, preferred_branch_id, profile_status, timestamps, archived_at. | PK UUID; unique user_id; FKs User/Branch RESTRICT; status/archive check; lookup by user; preferred branch index only when queried. | No copied identity or derived totals; customer-owned access; archive/anonymize per OQ-DATA-001. FR-CUS-001/004; BR-CUS-001.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### CustomerAddress (customer_addresses)

- Registry ID: ENT-022; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | CustomerAddress → customer_addresses | Mutable saved delivery location/recipient. Customer FK, label, name/phone, ISO country, locality/address lines, optional coordinates, default flag, timestamps/archive. | PK UUID; FK Customer RESTRICT; active default partial unique per customer; lat/lon pair/range checks; (customer_profile_id, archived_at, created_at) list. | Sensitive PII/location; archive; order snapshots remain separate. FR-CUS-002; BR-CUS-001; OQ-ORG-001, OQ-DATA-001.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### EmployeeProfile (employee_profiles)

- Registry ID: ENT-023; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | EmployeeProfile → employee_profiles | Current employment and directory facts linked to User: employee code, department, position, manager, type/status, hired/terminated dates. | PK UUID; unique User and employee_code; RESTRICT FKs/self-FK; date/status checks; directory, department, position, manager indexes. | Personnel data; current row canonical, all changes append history; no salary/ID/bank data. FR-ORG-003; BR-ORG-003.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### Department (departments)

- Registry ID: ENT-024; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | Department → departments | Flat, bilingual organizational catalogue: unique code, names/descriptions, status, timestamps/archive. | PK UUID; unique department_code; name/status checks; status index only if measured. | Archive when referenced; no parent hierarchy absent requirement. OQ-ADM-001, OQ-DATA-001.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### JobPosition (job_positions)

- Registry ID: ENT-025; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | JobPosition → job_positions | Stable position code, bilingual title/description, optional department, status, timestamps/archive. | PK UUID; unique position_code; RESTRICT Department FK; status/title checks; (department_id, position_status) when queried. | Label only; never grants Role or Permission. FR-ORG-003; OQ-ORG-004.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### EmployeeEmploymentHistory (employee_employment_history)

- Registry ID: ENT-026; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | EmployeeEmploymentHistory → employee_employment_history | Append-only prior/new employment values, changed fields, effective/recorded times, actor/reason. | PK UUID; FKs employee, before/after dept/position/manager, actor all RESTRICT; event/value checks; (employee_profile_id, effective_at DESC, recorded_at DESC). | Sensitive personnel evidence; append-only and retention TBD. FR-ORG-003; BR-AUD-001; OQ-DATA-001/OQ-AUD-001/002.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### EmployeeBranchAssignment (employee_branch_assignments)

- Registry ID: ENT-027; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | EmployeeBranchAssignment → employee_branch_assignments | Operational employee membership at Branch, primary flag, date range, status, assigning/revoking actor. | PK UUID; FKs Employee/Branch/User RESTRICT; unique partial active employee/branch; unique partial active primary per employee; date/status checks; branch and employee roster indexes. | Revocation history retained; does not grant authorization. FR-ORG-003; BR-ORG-003; OQ-ORG-003.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### Branch (branches)

- Registry ID: ENT-028; owner: Customers, Employees and Branches; design status: FOUNDATION SCOPE APPROVED; field details partially open.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | Branch → branches | Single-business operational site: code, bilingual names, contact/address, coordinates, IANA timezone, lifecycle status, archive actor/time. | PK UUID; unique code; country/phone/coordinate/status checks; User archive-actor RESTRICT; status/city query index only if measured. | Public location/contact; archived not deleted; referenced by operational domains. FR-ORG-001/002/004; BR-ORG-001..004.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### BranchWorkingHour (branch_working_hours)

- Registry ID: ENT-029; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | BranchWorkingHour → branch_working_hours | Weekly local wall-clock interval by ISO weekday and period, with explicit all-day/overnight form. | PK UUID; Branch FK RESTRICT; unique branch/day/period; day/period/time-shape checks; schedule indexed by the unique key; overlap across periods is transactionally checked. | Replace with archived/recorded edits under audit policy. FR-ORG-002/004; OQ-ORG-001.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### BranchSpecialHour (branch_special_hours)

- Registry ID: ENT-030; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | BranchSpecialHour → branch_special_hours | Date-specific CLOSED override or replacement open interval with reason/actor. | PK UUID; Branch/User RESTRICT; active branch/date/period unique; partial unique closed/day; shape checks; overlap and closure/replacement conflict checked under branch/date lock. | Supersede/archive, keep actor evidence; no hardcoded holidays. FR-ORG-002/004; OQ-ORG-001, OQ-AUD-001/002.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

### BranchStatusHistory (branch_status_history)

- Registry ID: ENT-031; owner: Customers, Employees and Branches; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | BranchStatusHistory → branch_status_history | Immutable status transition from prior to new state with effective/recorded times, actor, reason, estimated reopen. | PK UUID; Branch/User RESTRICT; status/expected-reopen checks; (branch_id, effective_at DESC, changed_at DESC); status plus history updated atomically. | Operational evidence; no automatic order cancellation/reopening; OQ-DATA-001/OQ-AUD-001/002.
- Full source: [customers-employees-branches/entity-dictionary.md](../customers-employees-branches/entity-dictionary.md).

## 4.4 ? Products and Customization

### Category (categories)

- Registry ID: ENT-032; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | Category / categories | id uuid PK; category_code varchar(64) NOT NULL; slug varchar(180) NOT NULL; parent_category_id uuid NULL; name_en varchar(140) NOT NULL; name_ar varchar(140) NULL; description_en text NULL; description_ar text NULL; image_reference varchar(512) NULL; image_alt_en/ar varchar(300) NULL; display_order integer NOT NULL DEFAULT 0; category_status text NOT NULL; published_at timestamptz NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL; archived_by_user_id uuid NULL. | Unique code and slug; self-FK and User actor FK; no self-parent/check cycles require transaction validation. See [categories](../products-customization/categories-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### Product (products)

- Registry ID: ENT-033; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | Product / products | id uuid PK; product_code varchar(64) NOT NULL; slug varchar(180) NOT NULL; name_en varchar(180) NOT NULL; name_ar varchar(180) NULL; short_description_en/ar varchar(500) NULL; description_en/ar text NULL; product_type text NOT NULL; default_preparation_minutes integer NULL; publication_status text NOT NULL; published_at timestamptz NULL; created_by_user_id/updated_by_user_id uuid NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique code/slug; actor FKs to Phase 4.2 users.id; status/type/prep checks. No base price, stock, rating, favorite, or sales aggregate. See [products](../products-customization/products-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductCategory (product_categories)

- Registry ID: ENT-034; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | ProductCategory / product_categories | id uuid PK; product_id uuid NOT NULL; category_id uuid NOT NULL; is_primary boolean NOT NULL DEFAULT false; display_order integer NOT NULL DEFAULT 0; created_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique active product/category pair; at most one active primary per product (partial unique); FKs Product/Category RESTRICT.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductMedia (product_media)

- Registry ID: ENT-035; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | ProductMedia / product_media | id uuid PK; product_id uuid NOT NULL; product_variant_id uuid NULL; required file_id uuid and file_version_id uuid; media_kind text NOT NULL; width_px/height_px integer NULL; duration_ms bigint NULL; alt_text_en/ar varchar(300) NULL; caption_en/ar varchar(300) NULL; display_order integer NOT NULL DEFAULT 0; is_primary boolean NOT NULL DEFAULT false; media_status text NOT NULL; created_by_user_id uuid NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL. | Composite Product/Variant FK; File/FileVersion FK RESTRICT; public media publication requires suitable alt text and clean exact version; one active primary per product scope and per variant scope; no storage metadata duplicated. See [media](../products-customization/product-media-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### Tag (tags)

- Registry ID: ENT-036; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | Tag / tags | id uuid PK; tag_code varchar(64) NOT NULL; label_en varchar(120) NOT NULL; label_ar varchar(120) NULL; description_en/ar text NULL; tag_status text NOT NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL; archived_by_user_id uuid NULL. | Unique stable code; actor FK; controlled editorial metadata.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductTag (product_tags)

- Registry ID: ENT-037; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | ProductTag / product_tags | id uuid PK; product_id/tag_id uuid NOT NULL; display_order integer NOT NULL DEFAULT 0; created_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique active product/tag pair; both FKs RESTRICT; no badge metric stored here.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### Allergen (allergens)

- Registry ID: ENT-038; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | Allergen / allergens | id uuid PK; allergen_code varchar(64) NOT NULL; name_en varchar(120) NOT NULL; name_ar varchar(120) NULL; description_en/ar text NULL; status text NOT NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique controlled code; archived, not deleted after use. Catalogue values need food-safety review; no seed data.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductAllergen (product_allergens)

- Registry ID: ENT-039; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | ProductAllergen / product_allergens | id uuid PK; product_id/configuration_version_id uuid NOT NULL; scope_type text NOT NULL; product_variant_id uuid NULL; product_option_value_id uuid NULL; allergen_id uuid NOT NULL; assessment_status text NOT NULL; evidence_source text NOT NULL; reviewed_by_user_id uuid NULL; reviewed_at timestamptz NULL; notes varchar(500) NULL; created_at timestamptz NOT NULL. | Exactly one target per scope; composite same-product/version FKs; conditional unique per scope+allergen; no row means unknown, not absent. See [allergens](../products-customization/allergens-dietary-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### OptionGroup (option_groups)

- Registry ID: ENT-040; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | OptionGroup / option_groups | id uuid PK; code varchar(64) NOT NULL; name_en varchar(140) NOT NULL; name_ar varchar(140) NULL; description_en/ar text NULL; selection_type text NOT NULL; status text NOT NULL DEFAULT 'ACTIVE'; created_at/updated_at timestamptz NOT NULL. | Unique stable code; check SINGLE/MULTIPLE; referenced groups archived.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### OptionValue (option_values)

- Registry ID: ENT-041; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | OptionValue / option_values | id uuid PK; option_group_id uuid NOT NULL; code varchar(64) NOT NULL; label_en varchar(180) NOT NULL; label_ar varchar(180) NULL; description_en/ar text NULL; media_reference varchar(512) NULL; dimension_mm numeric(8,2) NULL; servings_min/max integer NULL; weight_grams numeric(10,2) NULL; color_hex varchar(7) NULL; display_order integer NOT NULL DEFAULT 0; status text NOT NULL DEFAULT 'ACTIVE'; created_at/updated_at timestamptz NOT NULL. | Unique (option_group_id,code) and (option_group_id,id) for composite ownership; typed checks; see [values](../products-customization/option-values-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductConfigurationVersion (product_configuration_versions)

- Registry ID: ENT-042; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | ProductConfigurationVersion / product_configuration_versions | id uuid PK; product_id uuid NOT NULL; version_number integer NOT NULL; version_status text NOT NULL; effective_from/effective_to timestamptz NULL; created_by_user_id/published_by_user_id uuid NULL; supersedes_version_id uuid NULL; change_summary text NULL; revision integer NOT NULL DEFAULT 1; created_at/updated_at timestamptz NOT NULL DEFAULT now(); published_at timestamptz NULL until publish. | Unique (product_id,version_number) and (product_id,id); effective window and status checks; one current published version per Product; immutable after publish.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductOptionGroup (product_option_groups)

- Registry ID: ENT-043; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 | ProductOptionGroup / product_option_groups | id uuid PK; configuration_version_id/option_group_id uuid NOT NULL; min_selections integer NOT NULL DEFAULT 0; max_selections integer NULL; is_available boolean NOT NULL DEFAULT true; variant_defining boolean NOT NULL DEFAULT false; display_order integer NOT NULL DEFAULT 0; optional bilingual label/description overrides; created_at/updated_at timestamptz NOT NULL. | Unique version/group; min/max and SINGLE cardinality checks; FKs RESTRICT; required derives from min > 0.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductOptionValue (product_option_values)

- Registry ID: ENT-044; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 | ProductOptionValue / product_option_values | id uuid PK; configuration_version_id/product_option_group_id/option_value_id uuid NOT NULL; price_adjustment numeric(19,4) NOT NULL DEFAULT 0 (candidate scale); pricing_basis text NOT NULL; is_default boolean NOT NULL DEFAULT false; is_available boolean NOT NULL DEFAULT true; min_quantity/max_quantity integer NULL; bilingual display overrides NULL; created_at/updated_at timestamptz NOT NULL. | Unique group/value; composite FKs enforce version/group/value ownership; availability/default/quantity/basis checks.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductOptionRule (product_option_rules)

- Registry ID: ENT-045; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 | ProductOptionRule / product_option_rules | id uuid PK; configuration_version_id uuid NOT NULL; source group/value selector UUIDs (at least one); target group/value selector UUIDs (at least one); rule_type text NOT NULL; quantity_limit integer NULL; message_en/ar text NULL; is_active boolean NOT NULL DEFAULT true; display_order integer NOT NULL DEFAULT 0; created_at/updated_at timestamptz NOT NULL. | Typed REQUIRES/EXCLUDES/ENABLES/DISABLES/LIMITS_QUANTITY checks; all references same version/product; semantic satisfiability checked at publish.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductVariant (product_variants)

- Registry ID: ENT-046; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 | ProductVariant / product_variants | id uuid PK; product_id uuid NOT NULL; sku varchar(80) NOT NULL; variant_code varchar(64) NULL; display_name_en/ar varchar(180) NULL; fulfillment_mode text NULL; preparation_minutes integer NULL; is_default boolean NOT NULL DEFAULT false; status text NOT NULL; combination_key varchar(64) NOT NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique product/SKU and product/combination; one active default partial unique; stable inventory/recipe identity; fulfillment classification remains optional/proposed; see [variants](../products-customization/product-variants-schema.md).
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductVariantValue (product_variant_values)

- Registry ID: ENT-047; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 | ProductVariantValue / product_variant_values | id uuid PK; product_variant_id/configuration_version_id/product_option_group_id/product_option_value_id uuid NOT NULL; created_at timestamptz NOT NULL. | Unique variant/value; same configuration/group/value composite FKs; only variant-defining groups; one value/group as policy demands.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductBundleComponent (product_bundle_components)

- Registry ID: ENT-048; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 | ProductBundleComponent / product_bundle_components | id uuid PK; configuration_version_id/bundle_product_id/component_product_id/component_configuration_version_id uuid NOT NULL; component_variant_id uuid NULL; quantity integer NOT NULL DEFAULT 1; display_order integer NOT NULL DEFAULT 0; is_visible_to_customer boolean NOT NULL DEFAULT true; created_at/updated_at timestamptz NOT NULL DEFAULT now(). | FKs and composite same-product/version ownership pin the component configuration revision; quantity > 0; no self-reference; unique component per bundle revision; cycle detection at publication.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductCustomField (product_custom_fields)

- Registry ID: ENT-049; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 | ProductCustomField / product_custom_fields | id uuid PK; configuration_version_id uuid NOT NULL; field_code varchar(64) NOT NULL; field_type text NOT NULL; label_en varchar(180) NOT NULL; label_ar varchar(180) NULL; bilingual placeholder/help text NULL; is_required boolean NOT NULL DEFAULT false; max_length integer NULL; display_order integer NOT NULL DEFAULT 0; is_available boolean NOT NULL DEFAULT true; optional price_adjustment numeric(19,4) and pricing_basis text; created_at/updated_at timestamptz NOT NULL. | Unique version/code; typed field/length/price checks; no customer-entered values in Catalog.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductPriceHistory (product_price_history)

- Registry ID: ENT-050; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 | ProductPriceHistory / product_price_history | id uuid PK; product_id/product_variant_id/configuration_version_id uuid NOT NULL; currency_code char(3) NOT NULL; amount numeric(19,4) NOT NULL (candidate); effective_from timestamptz NOT NULL; effective_to timestamptz NULL; changed_by_user_id uuid NULL; change_reason text NULL; created_at timestamptz NOT NULL. | Unique variant/version/currency; same-product FKs; nonnegative exact amount and valid half-open interval; no overlapping periods via exclusion/custom SQL or serialized transaction.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### BranchProduct (branch_products)

- Registry ID: ENT-051; owner: Products and Customization; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 | BranchProduct / branch_products | id uuid PK; branch_id/product_id uuid NOT NULL; catalog_enabled boolean NOT NULL DEFAULT false; available_from/available_to timestamptz NULL; preparation_minutes_override integer NULL; created_by_user_id/updated_by_user_id uuid NULL; created_at/updated_at timestamptz NOT NULL; archived_at timestamptz NULL. | Unique branch/product; Branch FK uses actual Phase 4.3 branches.id; Product FK RESTRICT; interval/prep checks.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### BranchProductVariant (branch_product_variants)

- Registry ID: ENT-052; owner: Products and Customization; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 | BranchProductVariant / branch_product_variants | id uuid PK; branch_product_id/branch_id/product_id/product_variant_id uuid NOT NULL; catalog_enabled boolean NOT NULL DEFAULT true; available_from/available_to timestamptz NULL; reason text NULL; actor/timestamps; archived_at timestamptz NULL. | Unique branch-product/variant; composite FKs prove same branch/product and variant ownership; cannot bypass disabled parent.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

### ProductStatusHistory (product_status_history)

- Registry ID: ENT-053; owner: Products and Customization; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 | ProductStatusHistory / product_status_history | id uuid PK; product_id uuid NOT NULL; previous_status text NULL; new_status text NOT NULL; effective_at timestamptz NOT NULL; actor_user_id uuid NULL; reason text NULL; created_at timestamptz NOT NULL DEFAULT now(). | Append-only; Product/actor FKs RESTRICT; index product/time; transaction couples status update and history insert.
- Full source: [products-customization/entity-dictionary.md](../products-customization/entity-dictionary.md).

## 4.5 ? Suppliers and Procurement

### Supplier (suppliers)

- Registry ID: ENT-054; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | Supplier → suppliers | id uuid; supplier_code varchar(64); bilingual display names varchar(180); legal_business_name varchar(240)?; registration_country_code char(2)?; tax/commercial registration numbers varchar(100)?; contact_email varchar(254)?, contact_phone varchar(32)?; descriptive payment terms varchar(240)?; lead days integer?; supplier_status text; internal notes text?; actor UUIDs; timestamps; archive marker. | Unique stable code; optional identifiers are not globally unique; User FKs RESTRICT. Restricted business data, no bank secrets. FR-PROC-001, OQ-PROC-001. [Profile](../suppliers-procurement/supplier-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierContact (supplier_contacts)

- Registry ID: ENT-055; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | SupplierContact → supplier_contacts | id uuid; supplier_id uuid; name/title/email/phone/contact type; is_primary boolean; contact_status text; timestamps; archived_at timestamptz?; optional actor UUID. | Supplier FK; partial unique active primary per supplier; contact info restricted. FR-PROC-001, OQ-DATA-001. [Contacts](../suppliers-procurement/supplier-contacts-addresses-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierAddress (supplier_addresses)

- Registry ID: ENT-056; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | SupplierAddress → supplier_addresses | id uuid; supplier; type/label; country char(2); admin area/city/district; address lines; postal code; primary/status; timestamps/archive; actor. | Supplier FK; partial unique primary (supplier_id,address_type); no jurisdiction-specific required fields inferred. FR-PROC-001/002. [Addresses](../suppliers-procurement/supplier-contacts-addresses-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierDocument (supplier_documents)

- Registry ID: ENT-057; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | SupplierDocument → supplier_documents | id uuid; supplier; file_id uuid; optional file_version_id uuid; superseded-document UUID?; type; issue/expiry date?; verification status; reviewer/time; upload actor; created/archive. | Supplier/File/FileVersion/User/self FKs RESTRICT; date/state checks; append new verification/version context, no file binary. FR-PROC-001, NFR-MEDIA-001. [Documents](../suppliers-procurement/supplier-documents-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierIngredient (supplier_ingredients)

- Registry ID: ENT-058; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | SupplierIngredient → supplier_ingredients | id uuid; supplier/Ingredient/Unit UUIDs; supplier item code; packaging key; supplier description; MOQ and increment numeric(24,9)?; lead days; business-preferred bool; notes/status/timestamps/archive. | Supplier FK and future Phase 4.6 Ingredient/UOM FKs; unique supplier+item code and supplier+ingredient+unit+pack; candidate one global preferred ingredient row; FR-PROC-001, FR-INV-002, OQ-INV-006. [Mapping](../suppliers-procurement/supplier-ingredients-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierPriceHistory (supplier_price_history)

- Registry ID: ENT-059; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | SupplierPriceHistory → supplier_price_history | id uuid; supplier ingredient; unit price numeric(19,6) candidate; ISO currency char(3); effective instants; status; quoted/approved actor/time; source/reason; creator/time. | SupplierIngredient/User FKs; nonnegative amount and valid period; no overlapping approved item/currency periods; historical immutable. FR-PROC-001/004, OQ-PROC-001, OQ-INV-005. [Prices](../suppliers-procurement/supplier-price-history-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### SupplierStatusHistory (supplier_status_history)

- Registry ID: ENT-060; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | SupplierStatusHistory → supplier_status_history | id uuid; supplier; previous/new status; effective UTC time; actor UUID?; reason; created time. | Supplier/User FKs; append-only; status update transactionally paired; index supplier+time. FR-PROC-001/004, BR-AUD-001, OQ-PROC-001. [Lifecycle](../suppliers-procurement/supplier-lifecycle-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrder (purchase_orders)

- Registry ID: ENT-061; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | PurchaseOrder → purchase_orders | id uuid; unique PO number; supplier/branch/requester UUIDs; lifecycle status; create/update; cancel/close actor/time; row version. | Supplier/Branch/User FKs; one stable branch and supplier; no mutable commercial or receipt totals. FR-PROC-002/004, BR-ORG-003. [Aggregate](../suppliers-procurement/purchase-orders-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrderItem (purchase_order_items)

- Registry ID: ENT-062; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | PurchaseOrderItem → purchase_order_items | id uuid; purchase order; stable line_number integer; optional line code; created/archive. | Unique PO+line number and PO+id; stable line identity only, no current price/qty. FR-PROC-002/004. [Items](../suppliers-procurement/purchase-order-items-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrderRevision (purchase_order_revisions)

- Registry ID: ENT-063; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | PurchaseOrderRevision → purchase_order_revisions | id uuid; PO/revision number/self predecessor; revision status; receiving StockLocation UUID; vendor contact/address/payment-term snapshot; currency; expected date; subtotal/discount/shipping/tax/grand total numeric candidates; approval-policy-version UUID?; create/submit/commit actors/time; reason; row version. | Unique PO+revision number/id; FKs same PO/scope; immutable after submit; exact committed revision used for receipts. FR-PROC-002/004; OQ-PROC-001, OQ-FIN-001/002. [Revisions](../suppliers-procurement/purchase-order-revisions-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrderRevisionItem (purchase_order_revision_items)

- Registry ID: ENT-064; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | PurchaseOrderRevisionItem → purchase_order_revision_items | id uuid; revision/stable PO item; supplier item/Ingredient UUID; supplier item/ingredient descriptions; purchase/base UOM IDs and code/label snapshots; quantity numeric(24,9); conversion numeric(24,12); unit price/discount/tax numeric(19,6); line total numeric(22,6); currency/date/notes snapshots. | Unique revision+stable line; composite FKs same PO/revision; exact commercial terms and unit conversion frozen. FR-PROC-002/004; BR-INV-008/009/012; OQ-INV-005/006. [Revision lines](../suppliers-procurement/purchase-order-items-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrderStatusHistory (purchase_order_status_history)

- Registry ID: ENT-065; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 | PurchaseOrderStatusHistory → purchase_order_status_history | id uuid; PO; previous/new lifecycle status; actor/time/reason; created time. | PO/User FKs; append-only; root status transition atomic with event. FR-PROC-002/004, BR-AUD-001. [Lifecycle](../suppliers-procurement/purchase-order-lifecycle.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseApprovalPolicy (purchase_approval_policies)

- Registry ID: ENT-066; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 | PurchaseApprovalPolicy → purchase_approval_policies | id uuid; policy code; BUSINESS/BRANCH scope; branch UUID?; status; actor/timestamps. | Unique code; scope/null check; Branch FK for branch policy. OQ-PROC-001, OQ-ORG-003. [Policies](../suppliers-procurement/purchase-approval-policies.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseApprovalPolicyVersion (purchase_approval_policy_versions)

- Registry ID: ENT-067; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 | PurchaseApprovalPolicyVersion → purchase_approval_policy_versions | id uuid; policy/version number; draft/active/retired status; currency; effective period; total-basis code; separation settings; actors/timestamps. | Unique policy+version and policy+id; one active period per scope/currency; immutable published version. OQ-PROC-001, OQ-ORG-003, OQ-FIN-001/002. [Policies](../suppliers-procurement/purchase-approval-policies.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseApprovalStep (purchase_approval_steps)

- Registry ID: ENT-068; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 | PurchaseApprovalStep → purchase_approval_steps | id uuid; policy version; step number; minimum total numeric(22,6); required permission code; approvals count; distinct-approver and requester-approval booleans. | Unique version+step and version+threshold; valid threshold/count; cumulative steps. OQ-PROC-001, OQ-ORG-003/004. [Policies](../suppliers-procurement/purchase-approval-policies.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseApproval (purchase_approvals)

- Registry ID: ENT-069; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 | PurchaseApproval → purchase_approvals | id uuid; PO revision/policy version/step; approval slot; permission snapshot; branch; assigned and deciding User UUIDs?; status; decision time/reason; delegation source?; created time. | Unique revision+step+slot; composite same-version FKs; distinct actor/separation validated; decision immutable after set. BR-ORG-003, BR-AUD-001, OQ-PROC-001. [Approvals](../suppliers-procurement/purchase-approvals-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseOrderAttachment (purchase_order_attachments)

- Registry ID: ENT-070; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 | PurchaseOrderAttachment → purchase_order_attachments | id uuid; revision; attachment type; file_id uuid; optional file_version_id uuid; uploader; created/archive; superseded attachment UUID? | PO revision/File/FileVersion/User/self FKs RESTRICT; commercial context only; invoices remain Finance-owned. FR-PROC-002, NFR-MEDIA-001. [Revision attachments](../suppliers-procurement/purchase-order-revisions-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### GoodsReceipt (goods_receipts)

- Registry ID: ENT-071; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 | GoodsReceipt → goods_receipts | id uuid; unique receipt number; PO/revision/supplier/branch/StockLocation; supplier delivery reference; receiver/time; receipt and posting status; creation/posting idempotency UUIDs; Inventory posting ref?; notes; post actors/time; row timestamps. | Composite FKs prove exact committed PO/revision/branch/supplier; unique branch+creation key and unique posting key; posted immutable. FR-PROC-003/004, WF-009. [Header](../suppliers-procurement/goods-receipts-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### GoodsReceiptItem (goods_receipt_items)

- Registry ID: ENT-072; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 | GoodsReceiptItem → goods_receipt_items | id uuid; receipt/PO/revision/stable PO line/revision line; supplier item/Ingredient; delivered quantity numeric(24,9); actual UOM + code/label snapshot; base UOM/conversion snapshot; notes/time. | Unique receipt+revision line; composite ownership; delivered > 0; accepted/rejected/pending derived from inspections. FR-PROC-003/004, BR-INV-008/009. [Items](../suppliers-procurement/goods-receipt-items-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### GoodsReceiptLot (goods_receipt_lots)

- Registry ID: ENT-073; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 | GoodsReceiptLot → goods_receipt_lots | id uuid; receipt item; supplier lot number; manufacture/expiry dates; delivered quantity numeric(24,9); InventoryLot UUID?; lot snapshot/time. | Receipt item and future InventoryLot FKs; quantity >0/date check; quantities sum to item when batch tracking applies. FR-INV-004, BR-INV-004. [Lots](../suppliers-procurement/receipt-lots-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### QualityInspection (quality_inspections)

- Registry ID: ENT-074; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 | QualityInspection → quality_inspections | id uuid; receipt item; optional lot; attempt number/superseded inspection UUID; status; inspected/accepted/rejected quantities; inspector/time; reason/notes/evidence ref. | Receipt item/lot/User/self FKs; accepted+rejected=inspected on final decision; one effective decision per slice; supersession avoids double counts. FR-PROC-003, FR-INV-004, BR-INV-004/008. [Inspection](../suppliers-procurement/quality-inspections-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### ReceiptDiscrepancy (receipt_discrepancies)

- Registry ID: ENT-075; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 | ReceiptDiscrepancy → receipt_discrepancies | id uuid; PO/revision/revision line; receipt/item/lot?; type; expected/actual/difference quantities and amounts; currency/unit snapshot; description/status; reporting/resolving actors/time/reason. | Composite same-order/line/receipt FKs; typed value checks; immutable reported fact with separate resolution. FR-PROC-003/004, BR-INV-008/009/012, BR-AUD-001. [Discrepancies](../suppliers-procurement/receipt-discrepancies-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseReturn (purchase_returns)

- Registry ID: ENT-076; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 23 | PurchaseReturn → purchase_returns | id uuid; unique return number; supplier/branch/StockLocation; original receipt; status; requester/approver/dispatcher; timestamps; reason; Finance reference?; row version. | Receipt/supplier/branch same-scope FKs; no settlement without Finance evidence; status history. FR-PROC-003/004, FR-INV-003. [Returns](../suppliers-procurement/purchase-returns-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseReturnItem (purchase_return_items)

- Registry ID: ENT-077; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 24 | PurchaseReturnItem → purchase_return_items | id uuid; return; original receipt item/lot; future InventoryLot UUID; revision line; requested quantity/unit snapshot; approved/dispatched quantity?; reason/time. | Composite ancestry FKs; quantity bounded by accepted less active/dispatched returns under lock. BR-INV-002/008/010, OQ-INV-004/005. [Returns](../suppliers-procurement/purchase-returns-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

### PurchaseReturnStatusHistory (purchase_return_status_history)

- Registry ID: ENT-078; owner: Suppliers and Procurement; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 25 | PurchaseReturnStatusHistory → purchase_return_status_history | id uuid; return; previous/new status; actor/time/reason; created time. | Return/User FKs; append-only transition history; event+header update atomic. BR-AUD-001, OQ-PROC-002, OQ-AUD-001/002. [Returns](../suppliers-procurement/purchase-returns-schema.md)
- Full source: [suppliers-procurement/entity-dictionary.md](../suppliers-procurement/entity-dictionary.md).

## 4.6 ? Ingredients and Inventory

### IngredientCategory (ingredient_categories)

- Registry ID: ENT-079; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 IngredientCategory → ingredient_categories | id uuid PK; code varchar(64); names varchar(120); parent_id uuid?; display_order int; status text; timestamps | Self-FK RESTRICT; unique code; cycle validation | Archive; internal labels; FR-INV-001
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### Ingredient (ingredients)

- Registry ID: ENT-080; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 Ingredient → ingredients | id uuid PK; code varchar(64); category/base-unit UUID; bilingual name; class/status text; perishable bool; shelf days int?; temperatures numeric? | Category/UOM/User RESTRICT; unique code; min temp <= max; composite base-UOM target for InventoryItem | Archive, never delete historical identity; lot/expiry policy is on InventoryItem; FR-INV-001/002, FR-PROC-001, FR-PROD-001
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### UnitOfMeasure (unit_of_measures)

- Registry ID: ENT-081; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 UnitOfMeasure → unit_of_measures | id uuid PK; code varchar(32); names/symbol; dimension text; quantity_scale smallint; active bool | Unique code; dimension check; RESTRICT referenced rows | Deactivate, no semantic reuse; FR-INV-002
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### UnitConversion (unit_conversions)

- Registry ID: ENT-082; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 UnitConversion → unit_conversions | id uuid PK; from/to UUID; factor numeric(30,15); dimension; effective interval; version/status | UOM FKs; positive factor; interval; unique pair/version; no overlapping approved validity | New version only; FR-INV-002, BR-INV-009
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### IngredientUnitConversion (ingredient_unit_conversions)

- Registry ID: ENT-083; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 IngredientUnitConversion → ingredient_unit_conversions | id uuid PK; ingredient/from/base UOM UUID; factor numeric(30,15); package qty numeric(24,9)?; validity/version/status | Ingredient/UOM/User FKs; unique item/source/version; target matches base UOM | Versioned; historical snapshots persist; OQ-INV-006
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryItem (inventory_items)

- Registry ID: ENT-084; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 InventoryItem → inventory_items | id uuid PK; item_code varchar(80); type text; ingredient_id?/variant_id?; base UOM; tracking/expiry policy; status/version | Exactly-one-source CHECK; unique source/code; composite base-UOM FK for Ingredient; FKs Ingredient/ProductVariant/UOM RESTRICT | Archive only when quiescent; FR-INV-001/002
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### Warehouse (warehouses)

- Registry ID: ENT-085; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 Warehouse → warehouses | id uuid PK; branch UUID; scoped code; names; type/status; manager employee UUID? | Branch/Employee RESTRICT; unique branch+code and branch+id | Archive if empty; FR-INV-002, BR-ORG-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockLocation (stock_locations)

- Registry ID: ENT-086; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 StockLocation → stock_locations | id uuid PK; warehouse UUID; scoped code; parent UUID?; names; type/capabilities; virtual/status | Warehouse/self composite FKs; unique warehouse+code; no cycles | Cannot archive with stock/work; FR-INV-002/006
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryLot (inventory_lots)

- Registry ID: ENT-087; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 InventoryLot → inventory_lots | id uuid PK; item UUID; internal/supplier lot numbers; receipt-lot/production-batch UUID?; dates; cost-history UUID? | Item/receipt-lot/cost-history FKs; unique item+internal no.; expiry/manufacture check | Retain per approved policy; supplier trace data restricted; FR-INV-004, FR-PROC-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockBalance (stock_balances)

- Registry ID: ENT-088; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 StockBalance → stock_balances | id uuid PK; item/location/lot?/quality; on_hand/reserved numeric(24,9); version/time | FKs RESTRICT; null-safe unique grain; nonnegative and reserved<=on_hand | Mutable projection; reconcile to ledger; FR-INV-002/005
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryOperation (inventory_operations)

- Registry ID: ENT-089; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 InventoryOperation → inventory_operations | id uuid PK; type; idempotency key; branch/user; reservation UUID?; times/reason/status; reversal UUID? | User/Branch/reservation/self FKs; unique idempotency key; other source rows reference operation through typed FKs | Append/terminal status; audit-sensitive; NFR-IDEMP-001
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockMovement (stock_movements)

- Registry ID: ENT-090; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 StockMovement → stock_movements | id uuid PK; unique operation UUID; type; effective/posting times; reference/currency? | Operation FK; one header per operation | Immutable; FR-INV-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockMovementEntry (stock_movement_entries)

- Registry ID: ENT-091; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 StockMovementEntry → stock_movement_entries | id uuid PK; movement/line; item/location/lot?/quality; signed physical/reserved numeric; conversion/cost snapshots | Movement/item/location/lot FKs; unique movement+line; valid compatible dimensions | Immutable, reverse by new operation; BR-INV-002
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockReservation (stock_reservations)

- Registry ID: ENT-092; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 StockReservation → stock_reservations | id uuid PK; number; branch; owner kind + typed order/production FK?; status/expiry/version/key | Branch/User + future source FKs; exactly one owner; unique source/idempotency | State transitions; personal/order references restricted; FR-INV-005
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockReservationItem (stock_reservation_items)

- Registry ID: ENT-093; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 StockReservationItem → stock_reservation_items | id uuid PK; reservation/line; item; required/allocated/consumed/released numeric; use-at time | Reservation/item FKs; unique line; reconciliation checks/transaction | Mutable counters plus immutable movements; FR-INV-005
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockReservationAllocation (stock_reservation_allocations)

- Registry ID: ENT-094; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 StockReservationAllocation → stock_reservation_allocations | id uuid PK; item; balance grain; allocated/consumed/released numeric; rank/version | Composite FK to reservation item and balance; unique item/grain | Updated under lock; movements immutable; BR-INV-005/006
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryCostHistory (inventory_cost_history)

- Registry ID: ENT-095; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 InventoryCostHistory → inventory_cost_history | id uuid PK; item/scope/branch?/currency/sequence; before/incoming/after qty/value/average; movement; adjustment link | Item/Branch/movement/self FKs; unique sequence/source; numeric checks | Append-only sensitive financial data; FR-INV-008, BR-INV-012
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransfer (stock_transfers)

- Registry ID: ENT-096; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 StockTransfer → stock_transfers | id uuid PK; number; source/destination branch/location; requester/approver; status/times/version | Branch/location/User FKs; distinct endpoints and location ownership | Event-backed lifecycle; FR-INV-006
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransferItem (stock_transfer_items)

- Registry ID: ENT-097; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 StockTransferItem → stock_transfer_items | id uuid PK; transfer/line; item/lot?; requested/approved/dispatched/received numeric; cost snapshot | Transfer/item/lot FKs; unique line; cumulative bounds | Aggregate from dispatch/receipt evidence; FR-INV-006
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransferDispatch (stock_transfer_dispatches)

- Registry ID: ENT-098; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 StockTransferDispatch → stock_transfer_dispatches | id uuid PK; transfer; number; InventoryOperation UUID; actor/time/status/key | Transfer/User/operation FKs; unique transfer+number/operation/key | Immutable once posted; BR-INV-007
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransferDispatchItem (stock_transfer_dispatch_items)

- Registry ID: ENT-099; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 StockTransferDispatchItem → stock_transfer_dispatch_items | id uuid PK; dispatch/transfer item; item/lot; source/transit; qty/cost; paired entry UUIDs | Composite endpoint FKs; unique source/transit entry; dispatched <= approved | Posted once, compensation by new operation; WF-013
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransferReceipt (stock_transfer_receipts)

- Registry ID: ENT-100; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 StockTransferReceipt → stock_transfer_receipts | id uuid PK; transfer/number; InventoryOperation UUID; actor/time/status/key | Transfer/User/operation FKs; unique transfer+number/operation/key | Posted once; discrepancy review; WF-013
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockTransferReceiptItem (stock_transfer_receipt_items)

- Registry ID: ENT-101; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 23 StockTransferReceiptItem → stock_transfer_receipt_items | id uuid PK; receipt/dispatch line; accepted/lost/damaged/rejected numeric; reason/movement | Receipt/dispatch/movement FKs; cumulative receipt <= dispatch | Immutable posted fact; BR-INV-007
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockAdjustment (stock_adjustments)

- Registry ID: ENT-102; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 24 StockAdjustment → stock_adjustments | id uuid PK; number; branch/location; reason/status; actors/times; count?/operation?/key | Branch/location/User/count/operation FKs; unique count result/key | Approval then immutable posting; FR-INV-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### StockAdjustmentItem (stock_adjustment_items)

- Registry ID: ENT-103; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 25 StockAdjustmentItem → stock_adjustment_items | id uuid PK; adjustment/line; item/lot?/quality; expected/counted/delta numeric | Adjustment/item/lot FKs; unique line; one posting movement | Immutable after post; BR-INV-003/010
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryCount (inventory_counts)

- Registry ID: ENT-104; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 26 InventoryCount → inventory_counts | id uuid PK; number/scope/type/status; snapshot/time marker; blind flag; actors/key | Branch/location/User FKs; unique number/key | Workflow, no stock effect until adjustment; FR-INV-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryCountItem (inventory_count_items)

- Registry ID: ENT-105; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 27 InventoryCountItem → inventory_count_items | id uuid PK; count/item/location/lot?/state; snapshot/observed/variance numeric; counter/recount ref | Count/item/balance FKs; null-safe unique grain | Snapshot immutable; observations preserved; BR-INV-003
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryCountRecount (inventory_count_recounts)

- Registry ID: ENT-106; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 28 InventoryCountRecount → inventory_count_recounts | id uuid PK; count item/attempt; observed numeric; actor/time/reason/evidence | CountItem/User FKs; unique item+attempt | Append-only attempt history; OQ-AUD-002
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryWasteRecord (inventory_waste_records)

- Registry ID: ENT-107; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 29 InventoryWasteRecord → inventory_waste_records | id uuid PK; number; branch/location/item/lot?; qty/reason/status; evidence; actors/times; production batch?/operation?/movement? | Branch/location/item/User/operation/movement FKs; unique idempotency/posting | Report→approval→disposal; restricted evidence; WF-014
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryReorderRule (inventory_reorder_rules)

- Registry ID: ENT-108; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 30 InventoryReorderRule → inventory_reorder_rules | id uuid PK; item; branch/location scope; thresholds/demand/lead/MOQ numeric/int; supplier mapping?; status | Item/scope/Procurement FK; unique active scope; consistency checks | Editable configuration with audit; FR-INV-007
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

### InventoryAlert (inventory_alerts)

- Registry ID: ENT-109; owner: Ingredients and Inventory; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 31 InventoryAlert → inventory_alerts | id uuid PK; item/scope/lot?; type/severity/trigger/threshold; status/times; dedupe; inventory operation?/lot source | Item/location/lot/operation FKs; unique active condition | Acknowledge/resolve lifecycle; FR-INV-007
- Full source: [ingredients-inventory/entity-dictionary.md](../ingredients-inventory/entity-dictionary.md).

## 4.7 ? Recipes and Production

### Recipe (recipes)

- Registry ID: ENT-110; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | Recipe -> recipes | stable recipe identity/code, bilingual names, class/status, owner branch, actors, row_version | User/Branch FKs; unique code; checks class/status | Archive only; proprietary formula; FR-PROD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeVersion (recipe_versions)

- Registry ID: ENT-111; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | RecipeVersion -> recipe_versions | recipe_id, version_no, state, output summary/UOM, durations, batch bounds, scaling, effective range, reviewers, released_at | Recipe/UOM/User; unique recipe+version; interval/quantity checks | Content immutable after release; FR-PROD-001/005
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeVersionLifecycleEvent (recipe_version_lifecycle_events)

- Registry ID: ENT-112; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | RecipeVersionLifecycleEvent -> recipe_version_lifecycle_events | version, sequence, old/new state, actor, reason, digest, time, optional successor | Version/User/self FK; unique sequence/idempotency | Append-only; OQ-PROD-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeIngredient (recipe_ingredients)

- Registry ID: ENT-113; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | RecipeIngredient -> recipe_ingredients | version/line, InventoryItem, role, step, quantity/UOM/base, conversion snapshot, loss ratio, optional child version | Version/Item/UOM/Conversion/Step FKs; positive qty; compatible unit; unique line | Immutable on release; FR-PROD-001; OQ-INV-006
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeStep (recipe_steps)

- Registry ID: ENT-114; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | RecipeStep -> recipe_steps | version/number, bilingual title/instructions, kind/duration, workstation type, capability and quality refs | Version/type/template FKs; unique version+number; duration >= 0 | Immutable on release; confidential; FR-PROD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeStepDependency (recipe_step_dependencies)

- Registry ID: ENT-115; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | RecipeStepDependency -> recipe_step_dependencies | predecessor/successor steps, dependency kind | Self FKs; unique pair; no self; recursive cycle validation | Immutable on release; FR-PROD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeStepMaterial (recipe_step_materials)

- Registry ID: ENT-116; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | RecipeStepMaterial -> recipe_step_materials | step, RecipeIngredient, staged base quantity, sequence | Step/ingredient FKs same version; unique use key; positive amount | Immutable on release; FR-PROD-001/002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeOutput (recipe_outputs)

- Registry ID: ENT-117; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | RecipeOutput -> recipe_outputs | version/line, InventoryItem, role, theoretical/expected qty/UOM, conversion, primary, cost weight, quality ref | Version/Item/UOM/template FKs; unique line; at least one primary via release txn | Immutable on release; FR-PROD-001/002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeScalingRule (recipe_scaling_rules)

- Registry ID: ENT-118; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | RecipeScalingRule -> recipe_scaling_rules | version, output range, fixed/linear/nonlinear policy, increment, duration/capacity modifiers, effective dates | Version/UOM FK; positive ordered range; non-overlap per scope | Versioned with RecipeVersion; OQ-PROD-004/OQ-INV-006
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeSubstitutionRule (recipe_substitution_rules)

- Registry ID: ENT-119; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | RecipeSubstitutionRule -> recipe_substitution_rules | version/BOM line, substitute item, ratio/max share, interval, review state/approver | Version/line/Item/User FKs; units/range; unique active rule scope | Approval snapshot retained; FR-PROD-002/BR-PROD-006
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### RecipeOptionRule (recipe_option_rules)

- Registry ID: ENT-120; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | RecipeOptionRule -> recipe_option_rules | version, Catalog config version/value, effect kind and typed target, amount/factor/duration | Recipe/Catalog/Inventory target FKs; effect-specific CHECK; unique mapping | Immutable when recipe released; FR-CAT-004/008
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionConfigurationSnapshot (production_configuration_snapshots)

- Registry ID: ENT-121; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 | ProductionConfigurationSnapshot -> production_configuration_snapshots | order item, proposed Phase 4.8 Sales OrderItem, ProductVariant, catalog version, digest, resolved scale/output | Unique OrderItem FK; Variant/config FKs; unique accepted source snapshot | Immutable restricted customer context; FR-SALES-005/FR-PROD-005
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionConfigurationSelection (production_configuration_selections)

- Registry ID: ENT-122; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 | ProductionConfigurationSelection -> production_configuration_selections | snapshot, Catalog option value, quantity, applied RecipeOptionRule, label/code snapshot | Snapshot/option/rule FKs; unique selection key | Immutable with snapshot; FR-CAT-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionOrder (production_orders)

- Registry ID: ENT-123; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 | ProductionOrder -> production_orders | number, Branch/type/priority, typed source FKs, planned/due/actual times, actor approvals, independent status dims, key/version | Branch/User/Sales/quote/plan FKs; unique number/source/key; valid source-kind check | Transitions append history; BR-PROD-005/WF-012
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionOrderItem (production_order_items)

- Registry ID: ENT-124; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 | ProductionOrderItem -> production_order_items | order/line, output InventoryItem, exact RecipeVersion, planned qty/UOM/base, due, optional estimate | Order/Item/Version FKs; composite output compatibility; unique line; optional unique snapshot child | Pinned before work; totals derived from batches; FR-PROD-001/002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionBatch (production_batches)

- Registry ID: ENT-125; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 | ProductionBatch -> production_batches | number, order item, RecipeVersion, branch/sequence, scale, planned output, actual times, state/key/version | Item/Version/Branch/User FKs; unique number/key; batch version matches item | Append facts; no delete after issue; FR-PROD-002/003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionBatchInput (production_batch_inputs)

- Registry ID: ENT-126; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 | ProductionBatchInput -> production_batch_inputs | batch, recipe line/additional reason, actual InventoryItem/lot/location, plan/actual qty/UOM/conversion, reservation, substitution, cost, loss | Batch/BOM/Item/Lot/Location/Reservation/Substitution FKs; lot-item and branch integrity | Actual immutable after posting; FR-PROD-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionBatchInputMovement (production_batch_input_movements)

- Registry ID: ENT-127; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 | ProductionBatchInputMovement -> production_batch_input_movements | batch input, effect issue/return/reversal, Inventory MovementEntry, signed qty, operation key/time | Input/MovementEntry FKs; unique movement entry/key | Append-only; prevents duplicate stock effect; NFR-IDEMP-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionBatchOutput (production_batch_outputs)

- Registry ID: ENT-128; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 | ProductionBatchOutput -> production_batch_outputs | batch/RecipeOutput, Item/Lot/Location, produced/accepted/rejected/quarantine qty, dates, disposition, cost, movement entry | Batch/output/item/lot/location/movement FKs; reconciliation; unique movement | Immutable posting; Inventory owns quality/stock; FR-PROD-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionBatchStep (production_batch_steps)

- Registry ID: ENT-129; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 | ProductionBatchStep -> production_batch_steps | batch/source step snapshot, interval/status, actor/evidence, checkpoint version | Batch/RecipeStep/User/template/resource FKs; unique attempt/step | Execution history retained; FR-PROD-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionStatusHistory (production_status_history)

- Registry ID: ENT-130; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 | ProductionStatusHistory -> production_status_history | typed order/batch/schedule/check/rework owner, sequence, from/to, actor/reason/time/key | Owner FKs; exactly one owner; unique seq/key | Append-only operational history; BR-AUD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionSchedule (production_schedules)

- Registry ID: ENT-131; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 | ProductionSchedule -> production_schedules | batch, revision, branch, start/end/due, timezone/local date, planner, state, predecessor, key | Batch/Branch/User/self FKs; unique batch+revision; valid interval | Append revision; old slots preserved; OQ-PROD-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionScheduleSlot (production_schedule_slots)

- Registry ID: ENT-132; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 23 | ProductionScheduleSlot -> production_schedule_slots | schedule, batch step, interval, workload/capability snapshot | Schedule/step FKs; unique schedule+step; interval bounds | Immutable published slot; OQ-PROD-003/004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionWorkstationType (production_workstation_types)

- Registry ID: ENT-133; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 24 | ProductionWorkstationType -> production_workstation_types | unique configurable code, bilingual name/status | Unique code; no fixed type enum | Archive when unused; OQ-PROD-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionWorkstation (production_workstations)

- Registry ID: ENT-134; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 25 | ProductionWorkstation -> production_workstations | branch/code, bilingual name, type, state, workload/capacity | Branch/type FKs; unique branch+code; capacity checks | Retire after allocations close; OQ-PROD-003/004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionEquipment (production_equipment)

- Registry ID: ENT-135; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 26 | ProductionEquipment -> production_equipment | branch/code, workstation, type, capacity/UOM, setup/clean, availability state | Branch/workstation/UOM FKs; unique branch+code; same-branch validation | Status history retained; no maintenance module; OQ-PROD-003/004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCapability (production_capabilities)

- Registry ID: ENT-136; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 27 | ProductionCapability -> production_capabilities | unique configurable capability code, bilingual label/state | Unique code; not a safety claim | Archive with history; OQ-PROD-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### WorkstationCapability (workstation_capabilities)

- Registry ID: ENT-137; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 28 | WorkstationCapability -> workstation_capabilities | workstation/capability, optional quantity/unit/effective interval | Typed FKs; unique workstation+capability; positive capacity | Effective history; OQ-PROD-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### EquipmentCapability (equipment_capabilities)

- Registry ID: ENT-138; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 29 | EquipmentCapability -> equipment_capabilities | equipment/capability, optional capacity/UOM/effective interval | Typed FKs; unique equipment+capability | Effective history; OQ-PROD-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCapacityRule (production_capacity_rules)

- Registry ID: ENT-139; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 30 | ProductionCapacityRule -> production_capacity_rules | branch, exactly one workstation/equipment/capability target, unit/capacity/window/setup/clean/efficiency/effective interval | Typed scope CHECK/FKs; positive capacity, valid interval, nonoverlap | Approved versions preserved; OQ-PROD-004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionResourceAllocation (production_resource_allocations)

- Registry ID: ENT-140; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 31 | ProductionResourceAllocation -> production_resource_allocations | schedule slot, exactly one typed workstation/equipment/employee assignment, capacity rule, interval/load/state/expiry/key | Typed resource FKs; exactly-one check; range exclusion or serialized shared-capacity check | Release/cancel append history; OQ-PROD-003/004
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionEmployeeAssignment (production_employee_assignments)

- Registry ID: ENT-141; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 32 | ProductionEmployeeAssignment -> production_employee_assignments | batch step, EmployeeProfile, EmployeeBranchAssignment, branch, responsibility, planned/actual duration/state | Employee/branch membership/step FKs; membership active/on date | Retain after transfer; HR shifts absent; FR-ORG-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionLaborEntry (production_labor_entries)

- Registry ID: ENT-142; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 33 | ProductionLaborEntry -> production_labor_entries | batch/step, employee or labor category, actual duration, rate/amount/currency snapshot, approval/source/key | Typed source FKs; positive duration, currency; unique source key | Append/adjust by reversal; restricted pay data; FR-PROD-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionMaterialPlan (production_material_plans)

- Registry ID: ENT-143; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 34 | ProductionMaterialPlan -> production_material_plans | branch, target output/config/version, as-of inventory version, planner/time/status | Branch/InventoryItem/RecipeVersion/config/User FKs; unique request/version | Immutable snapshot, stale after source changes; FR-PROD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionMaterialRequirement (production_material_requirements)

- Registry ID: ENT-144; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 35 | ProductionMaterialRequirement -> production_material_requirements | plan/line, level, InventoryItem, gross/on-hand/reserved/incoming/net qty, source path, child version | Plan/Item/UOM/recipe line/version FKs; nonnegative values | Planning evidence only; never physical stock; FR-PROD-001
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### QualityCheckTemplate (quality_check_templates)

- Registry ID: ENT-145; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 36 | QualityCheckTemplate -> quality_check_templates | code, bilingual identity, scope/status | Unique code; type/scope checks | Archive only; no standards inferred; FR-PROD-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### QualityCheckTemplateVersion (quality_check_template_versions)

- Registry ID: ENT-146; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 37 | QualityCheckTemplateVersion -> quality_check_template_versions | template/version/status/effective/reviewer/approver/digest | Template/User FKs; unique template+version | Immutable on release; NFR-DATA-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### QualityCheckItem (quality_check_items)

- Registry ID: ENT-147; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 38 | QualityCheckItem -> quality_check_items | template version/sequence, bilingual criterion, type, expected/min/max/unit, mandatory/critical | Version/UOM FKs; value-shape/type checks; unique sequence | Immutable with released template; no invented food limit
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionQualityCheck (production_quality_checks)

- Registry ID: ENT-148; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 39 | ProductionQualityCheck -> production_quality_checks | batch, optional output/step, exact template version, inspector/time/qty, outcome/review/evidence/key | Batch/output/step/template/User FKs; branch check; unique key | Repeated attempts append; NFR-SEC-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionQualityResult (production_quality_results)

- Registry ID: ENT-149; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 40 | ProductionQualityResult -> production_quality_results | check/item, exactly one typed value, unit, pass/fail/notes/evidence/actor | Check/template-item/UOM/User FKs; one value shape matches type | Immutable result; NFR-DATA-002
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionReworkRecord (production_rework_records)

- Registry ID: ENT-150; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 41 | ProductionReworkRecord -> production_rework_records | original batch/output, reason, approved version/instruction, resulting batch, approver/disposition/key | Batch/output/version/new batch/User FKs; unique rework sequence | Append-only; preserve original; BR-PROD-006 TBD
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCostEstimate (production_cost_estimates)

- Registry ID: ENT-151; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 42 | ProductionCostEstimate -> production_cost_estimates | version/output/plan qty/currency/time/source basis/status/approver | Version/Item/User FKs; positive plan; one currency | Snapshot retained after approval; FR-PROD-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCostEstimateLine (production_cost_estimate_lines)

- Registry ID: ENT-152; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 43 | ProductionCostEstimateLine -> production_cost_estimate_lines | estimate/category/qty/rate/amount/currency/typed material or labor/overhead source snapshot | Estimate and source FKs; currency consistent; exact numeric | Immutable estimate facts; FR-PROD-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCostEntry (production_cost_entries)

- Registry ID: ENT-153; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 44 | ProductionCostEntry -> production_cost_entries | batch/category/typed source, qty/rate/amount/currency/basis/time/actor/reversal/key | Batch and one typed source FK; unique source; signed adjustment checks | Append-only/reverse only; cost-restricted; FR-PROD-003
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionOverheadRate (production_overhead_rates)

- Registry ID: ENT-154; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 45 | ProductionOverheadRate -> production_overhead_rates | scope/category/basis/rate/currency/unit/effective interval/approver/status | Branch/resource/category/User FKs; positive rate, no overlap | Effective versions retained; OQ-INV-005/OQ-FIN
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCostSummary (production_cost_summaries)

- Registry ID: ENT-155; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 46 | ProductionCostSummary -> production_cost_summaries | batch/currency/revision, estimated/actual category totals, accepted qty/unit cost/variance/status | Batch/currency FKs; unique revision; derived sum checks | Rebuildable projection/final snapshot; not source ledger
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

### ProductionCostAllocation (production_cost_allocations)

- Registry ID: ENT-156; owner: Recipes and Production; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 47 | ProductionCostAllocation -> production_cost_allocations | summary/output/cost entry, basis, weight, allocated amount/currency/revision | Output/entry/summary FKs; nonnegative weight; allocation sum validated transactionally | Append allocation revision; OQ-INV-005
- Full source: [recipes-production/entity-dictionary.md](../recipes-production/entity-dictionary.md).

## 4.8 ? Cart, Orders and Pricing

### Cart (carts)

- Registry ID: ENT-157; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 | Cart → carts | Customer's mutable Sales intent | id uuid; customer_profile_id uuid; branch_id uuid; status text='ACTIVE'; currency_code varchar(3)?; version bigint=1; last_activity_at timestamptz; expires_at timestamptz?; converted_order_id uuid?; timestamps | PK id; FKs CustomerProfile/Branch/Order RESTRICT; unique converted order; partial unique active customer+branch; version>0; owner/status/activity and status/expiry indexes; mutable until conversion then retained | Customer relationship; FR-SALES-001/003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CartItem (cart_items)

- Registry ID: ENT-158; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 | CartItem → cart_items | Product variant/quantity in Sales cart | id uuid; cart_id uuid; product_id uuid; product_variant_id uuid; configuration_version_id uuid?; quantity integer; configuration_fingerprint bytea; customer_note text?; row_version bigint=1; timestamps | FKs Cart/Catalog RESTRICT; quantity positive; merge unique on cart/variant/fingerprint/(approved note hash); cart/order lookup indexes; delete only draft child after policy | Notes may contain PII; FR-SALES-002/003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CartItemOption (cart_item_options)

- Registry ID: ENT-159; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 | CartItemOption → cart_item_options | Versioned option selection | id uuid; cart_item_id uuid; configuration_version_id, option_group_id, option_value_id uuid; selected_quantity integer=1; customer_text text?; created time | Typed Catalog FKs; membership composite FK/transaction check; positive quantity; unique item/value if no repetition; item index; mutable with cart | Custom text; FR-CAT-004/008
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CartAdjustment (cart_adjustments)

- Registry ID: ENT-160; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 | CartAdjustment → cart_adjustments | Conditional provisional authorized adjustment | id, cart_id uuid; cart_item_id uuid?; category text; source_reference text?; amount numeric(p,s); currency_code varchar(3); basis_snapshot jsonb?; status text; reason text; created_by_user_id uuid | FKs Cart/Item/User; exactly-one cart/item scope; category/sign check; unique operation; cart/status index; append/reverse if used | Reason; BR-PRC-001, OQ-AUD-002
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CartCouponApplication (cart_coupon_applications)

- Registry ID: ENT-161; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 | CartCouponApplication → cart_coupon_applications | Coupon code evaluation input, not redemption | id, cart_id uuid; normalized code text; Marketing rule/result ref text?; validation_status text; validated_at timestamptz?; price_quote_id uuid?; timestamps | FKs Cart/Quote; one active application per cart/code candidate; cart index; mutable revalidation; no usage counter | Coupon code; OQ-MKT-001/004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### PriceQuote (price_quotes)

- Registry ID: ENT-162; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 | PriceQuote → price_quotes | Immutable Sales calculation/offer | id; customer_profile_id, cart_id, branch_id uuid; cart_version bigint; currency_code varchar(3); status text; input_fingerprint bytea; algorithm_version text; five totals numeric(p,s); created_at, expires_at timestamptz; accepted_at timestamptz?; accepted_checkout_session_id uuid? | FKs Customer/Cart/Branch/Session RESTRICT; unique session acceptance; expiry after creation; cart/version/customer indexes, status/expiry index; immutable | Commercial data; FR-SALES-003..005
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### PriceQuoteItem (price_quote_items)

- Registry ID: ENT-163; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 | PriceQuoteItem → price_quote_items | Immutable quote line | id, price_quote_id uuid; cart_item_id uuid?; line number; Product/Variant/config UUID refs; SKU/name snapshots; quantity integer; unit/subtotal/customization/discount/fees/tax/final numeric(p,s); currency_code varchar(3) | FK Quote/CartItem; unique quote+line; positive quantity/currency; quote index; immutable | Product/customer choices; BR-PRC-005
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### PriceQuoteComponent (price_quote_components)

- Registry ID: ENT-164; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 | PriceQuoteComponent → price_quote_components | Calculation component/result | id, price_quote_id uuid; price_quote_item_id uuid?; category, source version/ref, basis; rate numeric(p,s)?; amount numeric(p,s); currency; allocation method; sequence | FKs Quote/QuoteItem; exactly quote or line scope; unique quote+sequence; sum reconciliation transaction; immutable | Commercial breakdown; BR-PRC-001/006
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CheckoutSession (checkout_sessions)

- Registry ID: ENT-165; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 | CheckoutSession → checkout_sessions | One cart-version submit orchestration | id, customer/cart/quote/branch UUID; cart_version bigint; fulfillment choice; optional address ID; status text; expires_at, submitted_at timestamptz?; order_id uuid?; fingerprint; row version; timestamps | FKs owner/cart/quote/branch/address/order RESTRICT; one conversion; session/expiry/customer indexes; expire/recover/convert | Address relation; FR-SALES-004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### CheckoutAttempt (checkout_attempts)

- Registry ID: ENT-166; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 | CheckoutAttempt → checkout_attempts | Durable submit retry state, not payment | id, checkout_session_id, idempotency_key_id uuid; attempt_number integer; status; fingerprint; safe result code; order_id uuid?; started/completed times; correlation UUID | FKs Session/Key/Order; unique session+attempt; positive number; status/time check; recovery index; append attempts | No raw payload; NFR-IDEMP-001
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### Order (orders)

- Registry ID: ENT-167; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 | Order → orders | Confirmed commercial agreement/root | id uuid; customer_profile_id, branch_id uuid; public_order_number text; source_channel text; checkout_session_id, price_quote_id uuid?; typed future custom_quote_revision_id uuid?; optional created_by user; commercial_status text; revision/version integers; currency; confirmed/created/updated times | FKs Customer/Branch/Session/Quote/User and future CustomQuoteRevision RESTRICT; unique public number, checkout session/idempotency source; customer, branch/status/date indexes; never hard-delete confirmed | PII via customer link; FR-SALES-005/006
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderItem (order_items)

- Registry ID: ENT-168; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 | OrderItem → order_items | Historical line; includes former snapshot entity | id, order_id uuid; line number; Product/Variant/InventoryItem refs; SKU/bilingual label/description snapshots; ordered/cancelled/fulfilled integer quantities; base/customization/subtotal/discount/fee/tax/final numeric(p,s); currency; fulfillment/production info; Catalog/Recipe version refs | FK Order and typed owner refs; unique order+line; positive/reconciliation checks; order/product indexes; immutable except projected quantity state via child records | Customization/production info; FR-SALES-005
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderItemOption (order_item_options)

- Registry ID: ENT-169; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 | OrderItemOption → order_item_options | Accepted bilingual option snapshot | id, order_item_id uuid; optional Catalog IDs/version; group/value bilingual labels; quantity; price adjustment numeric(p,s); currency/basis; minimal production code/text | FK OrderItem RESTRICT; optional Catalog FK; positive quantity/currency check; item index; immutable | Customer inscription; BR-PRC-005
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderAddress (order_addresses)

- Registry ID: ENT-170; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 | OrderAddress → order_addresses | Recipient/address snapshot | id, order_id uuid; type; source customer address UUID?; recipient name/phone; country/governorate/city/area/street/building/floor/apartment/landmark/instructions text?; coordinates numeric?; snapshot time | FK Order RESTRICT, saved-address source optional; one/type candidate; order/type index; immutable | High PII/geolocation; NFR-SEC-004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderAdjustment (order_adjustments)

- Registry ID: ENT-171; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 | OrderAdjustment → order_adjustments | Approved commercial adjustment decision | id, order_id uuid; order_item_id uuid?; category/status; typed source ref; reason; actor/approver UUID; created/approved times | FKs Order/Item/User; exactly one scope; unique source operation; order/time index; append correction | Reason/actor; BR-SALES-004, OQ-AUD-002
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderPriceComponent (order_price_components)

- Registry ID: ENT-172; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 | OrderPriceComponent → order_price_components | Immutable accepted money component | id, order/item/adjustment UUID refs; category; source/version; basis; rate/amount numeric(p,s); currency; allocation method; posting time | FKs Order/Item/Adjustment; line/order exactly one scope; unique source operation; reconciliation transaction; immutable | Financial commercial data; BR-PRC-005/006
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderStatusHistory (order_status_history)

- Registry ID: ENT-173; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 | OrderStatusHistory → order_status_history | Append-only Sales-owned state transition | id, order_id uuid; dimension; previous/new state; optional actor UUID/system; source operation; reason; visibility; timestamp; correlation UUID | FK Order/User RESTRICT; unique operation+dimension; order/time and state/time indexes; no normal update/delete | Internal reason; NFR-LOG-002
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderNote (order_notes)

- Registry ID: ENT-174; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 | OrderNote → order_notes | Customer/staff/production/delivery communication | id, order_id uuid; optional item; author UUID/system; category; visibility; content text; correction ref; created time | FK Order/Item/User; order/time and visibility indexes; corrections append | Free text/PII; NFR-SEC-004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderRevision (order_revisions)

- Registry ID: ENT-175; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 | OrderRevision → order_revisions | Accepted immutable commercial amendment | id, order_id uuid; revision_number integer; previous revision UUID?; summary; previous/new total/currency; accepted quote UUID; actor/approval/consent; effective time; fingerprint | FKs Order/self/Quote/User; unique order+revision; optimistic order version; order/revision index; append-only | Commercial consent; FR-SALES-007
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderChangeRequest (order_change_requests)

- Registry ID: ENT-176; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 | OrderChangeRequest → order_change_requests | Proposed change and approval workflow | id, order_id uuid; requester; kind/reason/request JSONB bounded; status; quote UUID?; typed impact refs; approver/customer acceptance; timestamps; row version | FK Order/Quote/User; unique idempotency op; version/status index; retain decision history | Requests may contain PII; OQ-SALES-003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderCancellation (order_cancellations)

- Registry ID: ENT-177; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 | OrderCancellation → order_cancellations | Full/partial cancellation request/decision | id, order_id uuid; requester/system; reason/source; status; requested/approved/effective times; commercial adjustment amount/currency; operation key | FK Order/User; unique operation key; status/time/order indexes; append approval/reversal facts | Reason; OQ-FIN-006/007
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderCancellationItem (order_cancellation_items)

- Registry ID: ENT-178; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 | OrderCancellationItem → order_cancellation_items | Affected line/quantity | id, order_cancellation_id, order_item_id uuid; requested/approved quantities; original amount allocation/currency; reservation/production refs; outcome | FKs header/item/typed refs; positive/approved <= remaining invariant; unique cancellation+item; lock across active requests | Commercial facts; OQ-SALES-003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderReturn (order_returns)

- Registry ID: ENT-179; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 23 | OrderReturn → order_returns | Customer return/complaint case | id, order_id uuid; requester; reason/status; request/inspection/approval times; disposition; evidence/approval; replacement reference | FK Order/User/Media/linked Order; unique operation key; status/date index; append workflow | Evidence/PII; OQ-CUSTOM-004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderReturnItem (order_return_items)

- Registry ID: ENT-180; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 24 | OrderReturnItem → order_return_items | Returned line and eligibility | id, order_return_id, order_item_id uuid; requested/approved quantity; reason; inspection; resolution; inventory disposition ref; refund eligibility | FKs Return/Item; positive, approved <= fulfilled-not-returned invariant; unique return+item; order-item index | Complaint content; OQ-FIN-007/OQ-INV-004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderInventoryAllocation (order_inventory_allocations)

- Registry ID: ENT-181; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 25 | OrderInventoryAllocation → order_inventory_allocations | Sales link to Inventory reservation/allocation | id, order_item_id uuid; inventory_item_id, stock_reservation_id, optional lot/allocation UUIDs; reserved/consumed/released exact quantity+unit; status; operation key | Typed Inventory FKs; unique operation/reservation; quantities nonnegative and reconcile; order/item/reservation indexes; mirror only owner IDs/status | Operational; OQ-INV-001..003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderProductionRequirement (order_production_requirements)

- Registry ID: ENT-182; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 26 | OrderProductionRequirement → order_production_requirements | Sales link to Production requirement | id, order_item_id uuid; output InventoryItem UUID; required quantity/unit; RecipeVersion/config digest; due timestamp; capacity/ProductionOrder/Batch typed refs; status | Typed Production/Inventory/Catalog FKs; positive quantity; unique order-item+requirement; status/date/order indexes; Production owns execution | Custom configuration; OQ-PROD-001..004
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderRevisionItem (order_revision_items)

- Registry ID: ENT-183; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 27 | OrderRevisionItem → order_revision_items | Normalized changed-line evidence for an accepted revision | id uuid; order_revision_id uuid; order_item_id uuid?; price_quote_item_id uuid?; change_kind text; sequence; prior/revised quantity integer?; prior/revised line amount numeric(p,s)?; currency; created time | FKs Revision/OrderItem/QuoteItem RESTRICT; at least one line reference; add/change/remove-specific nullability CHECK; unique revision+sequence and partial unique changed item; order/revision index; immutable | Commercial terms; FR-SALES-007/OQ-SALES-003
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### OrderDocument (order_documents)

- Registry ID: ENT-184; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 28 | OrderDocument → order_documents | Secure pointer to centralized File metadata | id, order_id uuid; optional item/return; kind; file_id uuid; owner/visibility; hash; created actor/time; retention class | FK Order/File/User; unique file/role candidate; order/kind/time index; no blob/cascade | Attachments/financial docs; OQ-CUSTOM-004, OQ-DATA-001
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### IdempotencyKey (idempotency_keys)

- Registry ID: ENT-185; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 29 | IdempotencyKey → idempotency_keys | Shared reliability capability; Sales checkout is the first described consumer | id; actor scope UUID/kind; operation text; key hash; request fingerprint bytea; status; typed result refs; safe result metadata; created/expiry/lease times; row version | Unique actor+operation+key hash; lease/time and status indexes; fingerprint mismatch check; retain through retry horizon | Avoid raw payload; NFR-IDEMP-001
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

### DomainEventOutbox (domain_event_outbox)

- Registry ID: ENT-186; owner: Cart, Orders and Pricing; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 30 | DomainEventOutbox → domain_event_outbox | Sales-owned same-transaction publication intent | id uuid; aggregate-kind and aggregate ID (event envelope metadata, not FK/authorization); event type/version; aggregate sequence; correlation/causation UUID; safe payload jsonb; status; attempts; next retry/published times; error code; created time | Unique event ID and aggregate+sequence; pending index; bounded JSON; append payload/status only; retention after publish per ops | Payload allow-list; NFR-TX-001/OQ-OPS
- Full source: [cart-orders-pricing/entity-dictionary.md](../cart-orders-pricing/entity-dictionary.md).

## 4.9 ? Payments, Fulfillment and Cash

### PaymentMethod (payment_methods)

- Registry ID: ENT-187; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentMethod / payment_methods | Finance catalog; id uuid, code/name text, method kind, active/effective dates, audit. | PK id; unique code; linked by BranchPaymentMethod; configuration audited; RESTRICT after use. | FR-FIN-001; OQ-FIN-003/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### BranchPaymentMethod (branch_payment_methods)

- Registry ID: ENT-188; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: BranchPaymentMethod / branch_payment_methods | Branch enablement; branch_id, method_id, active range, display order and config snapshot. | FK Branch/Method; unique effective mapping; validate branch scope. | FR-FIN-001; OQ-ORG-002, FIN-003/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentProvider (payment_providers)

- Registry ID: ENT-189; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentProvider / payment_providers | Adapter identity; code/name, capability version, active state and audit. | Unique code; referenced by accounts; no secrets in row. | FR-FIN-002..005; OQ-FIN-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentProviderAccount (payment_provider_accounts)

- Registry ID: ENT-190; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentProviderAccount / payment_provider_accounts | Provider merchant/environment account; branch, external account ID, secret-manager reference/version, currencies/capabilities, active range. | Unique provider+environment+external ID; FK provider/branch; secret reference only. | FR-FIN-002..005; OQ-FIN-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### Payment (payments)

- Registry ID: ENT-191; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Payment / payments | Collectible obligation; typed Order/revision/purpose reference, customer/branch, optional selected PaymentMethod, amount/currency, status/version, due time, idempotency ref, actor/time. | Positive amount; unique obligation operation; typed Order relation; amount immutable after acceptance; no card fields. | FR-FIN-001; BR-FIN-001; OQ-FIN-001/004/006
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentAttempt (payment_attempts)

- Registry ID: ENT-192; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentAttempt / payment_attempts | Init/auth/capture/void/status operation; Payment/account, sequence, kind, amount/currency, provider key/hash, state, safe fingerprint, times/error. | Unique payment+sequence and scoped provider operation; pending/expiry indexes; no secrets or raw URL. | FR-FIN-002..005; BR-FIN-002..006; OQ-FIN-003/004
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentTransaction (payment_transactions)

- Registry ID: ENT-193; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentTransaction / payment_transactions | Immutable verified authorization/capture/void/refund/chargeback/cash-collection fact; payment/method, optional provider account/reference and attempt, optional Refund/CashCollection/Dispute source, type, amount/currency and event/verification times. | Online provider reference unique within account; cash event uses CashCollection identity with no provider account; positive exact amount and kind-specific currency/source check; parents RESTRICT; correct with compensating fact. | FR-FIN-001..005; BR-FIN-001..006; OQ-FIN-001/003/004/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentStatusHistory (payment_status_history)

- Registry ID: ENT-194; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentStatusHistory / payment_status_history | Append-only transition; prior/new state, actor, reason, event, time, correlation. | FK Payment RESTRICT; unique event/command; timeline index; sanitized metadata. | FR-FIN-001..005; BR-FIN-001..006
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentWebhookEvent (payment_webhook_events)

- Registry ID: ENT-195; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentWebhookEvent / payment_webhook_events | Provider inbox; account/event ID, kind, digest, verification/processing state, timestamps, attempt and safe error. | Unique account+event; optional attempt/transaction link; raw body omitted by default; quarantine mismatch. | FR-FIN-002..005; NFR-IDEMP-001/SEC; OQ-FIN-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentAllocation (payment_allocations)

- Registry ID: ENT-196; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentAllocation / payment_allocations | Apply captured/collected transaction to Order/revision obligation; target, amount/currency, time/source. | Typed order relation; positive amount; unique operation; allocations ≤ verified transaction under lock; immutable. | FR-FIN-001/005; BR-FIN-001; OQ-FIN-001/004/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### Refund (refunds)

- Registry ID: ENT-197; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Refund / refunds | Return request against capture; payment/capture, typed cancellation/return/revision, amount/currency, reason/status, requester/approver/times. | Positive amount; typed source integrity; active+successful refunds ≤ refundable amount under lock; audit preserved. | FR-FIN-004/005; BR-FIN-006/007; OQ-FIN-006/007
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### RefundItem (refund_items)

- Registry ID: ENT-198; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: RefundItem / refund_items | Optional line allocation to original payment allocation/order item; amount/currency, quantity/source snapshot. | Child sum equals header when required; typed links; immutable after approval. | FR-FIN-004/005; OQ-FIN-002/007, SALES-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### RefundAttempt (refund_attempts)

- Registry ID: ENT-199; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: RefundAttempt / refund_attempts | Provider operation; refund/account, sequence, amount/currency, token reference/hash, provider refund ID, state/times/code. | Unique refund+sequence and scoped provider ID; unknown outcome requires query; no credentials. | FR-FIN-003/004; NFR-IDEMP-001; OQ-FIN-003/007
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### RefundStatusHistory (refund_status_history)

- Registry ID: ENT-200; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: RefundStatusHistory / refund_status_history | Append-only refund transition with actor, source, reason and timestamps. | FK Refund RESTRICT; unique event; no hard delete. | FR-FIN-004/005; BR-FIN-007; OQ-AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentDispute (payment_disputes)

- Registry ID: ENT-201; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentDispute / payment_disputes | Provider dispute/chargeback; account/dispute ID, capture, amount/currency, category, deadlines, state/outcome, restricted evidence refs. | Unique scoped provider dispute; separate from refund; restricted evidence; history preserved. | FR-FIN-004/005; OQ-FIN-003/007, AUD-001/002
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentSettlement (payment_settlements)

- Registry ID: ENT-202; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentSettlement / payment_settlements | Provider batch/statement; account/source ID, currency/period, totals, digest, import/status times. | Unique account+batch; totals reconcile by currency; not customer collection; staged then immutable. | FR-FIN-005; OQ-FIN-001/003/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentSettlementItem (payment_settlement_items)

- Registry ID: ENT-203; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentSettlementItem / payment_settlement_items | Imported provider transaction/fee/refund/dispute/payout row; source ID, type, amount/currency, local link/status. | Unique batch+provider row; matched or unmatched; idempotent import; immutable source. | FR-FIN-005; OQ-FIN-003/005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentReconciliation (payment_reconciliations)

- Registry ID: ENT-204; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentReconciliation / payment_reconciliations | Provider review run; account/period/currency, actors, timestamps, status/totals. | FK account; unique source run key; period/status index; each rerun retained. | FR-FIN-005; OQ-FIN-001/003/005, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PaymentReconciliationItem (payment_reconciliation_items)

- Registry ID: ENT-205; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PaymentReconciliationItem / payment_reconciliation_items | Compare provider row and local transaction/refund/dispute; expected/observed amounts, currency, category/resolution. | FK run; typed source refs; mismatch persists to documented resolution; no source mutation. | FR-FIN-005; OQ-FIN-003/005/007
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### DeliveryZone (delivery_zones)

- Registry ID: ENT-206; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: DeliveryZone / delivery_zones | Serviceability code/name, normalized match selectors, priority, effective range/state. | Unique scoped code; deterministic overlap rule; no home GPS. | FR-FUL-001/002; OQ-FUL-002/003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### BranchDeliveryZone (branch_delivery_zones)

- Registry ID: ENT-207; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: BranchDeliveryZone / branch_delivery_zones | Branch-to-zone capability with effective interval. | FK Branch/Zone; unique effective mapping; preserve selected snapshot. | FR-FUL-001/002; OQ-ORG-002, FUL-002/004
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### DeliveryFeeRule (delivery_fee_rules)

- Registry ID: ENT-208; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: DeliveryFeeRule / delivery_fee_rules | Effective fee basis, amount/currency, threshold/priority, version/approver. | Valid dates; deterministic winner; accepted quote snapshots result. | FR-FUL-002; BR-PRC-001; FR-SALES-003/004; OQ-FUL-002, FIN-001/002
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### FulfillmentSlot (fulfillment_slots)

- Registry ID: ENT-209; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: FulfillmentSlot / fulfillment_slots | Dated branch/mode promise; local+UTC window, timezone, source hours version, cutoff/status. | Start < end; unique generation key; branch FK; confirmed promise immutable. | FR-FUL-001/003; OQ-FUL-001/003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### FulfillmentSlotCapacity (fulfillment_slot_capacities)

- Registry ID: ENT-210; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: FulfillmentSlotCapacity / fulfillment_slot_capacities | Dimensioned limit/committed units and version. | Nonnegative values; unique slot+dimension; lock/conditional update prevents overbook. | FR-FUL-001/003; OQ-FUL-001/003, PROD-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### FulfillmentSlotReservation (fulfillment_slot_reservations)

- Registry ID: ENT-211; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: FulfillmentSlotReservation / fulfillment_slot_reservations | Temporary/confirmed hold, typed checkout/order, units, expiry and state. | Positive units; unique active operation; release once; replacement before old release. | FR-FUL-001/003; NFR-CONC/IDEMP; OQ-FUL-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### Fulfillment (fulfillments)

- Registry ID: ENT-212; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Fulfillment / fulfillments | Operational handoff; Order/branch/mode, accepted snapshot/slot/status/version. | Order/Branch FKs; candidate one/order until partial split approved; not Order status; minimize PII. | FR-FUL-001/002; FR-SALES-003/004/006; OQ-FUL-001..004
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### FulfillmentItem (fulfillment_items)

- Registry ID: ENT-213; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: FulfillmentItem / fulfillment_items | OrderItem quantity allocated and delivered/failed/cancelled. | Unique fulfillment+item candidate; quantities reconcile under lock; no inventory movement. | FR-FUL-001/002; OQ-FUL-003/004, SALES-003
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### DeliveryAgent (delivery_agents)

- Registry ID: ENT-214; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: DeliveryAgent / delivery_agents | Operational profile referencing EmployeeProfile/User; no copied credentials/RBAC. | Unique employee profile; branch assignment eligibility; collect minimal data. | FR-FUL-002; OQ-FUL-003, ORG-003/004
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### DeliveryAssignment (delivery_assignments)

- Registry ID: ENT-215; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: DeliveryAssignment / delivery_assignments | Append-only assignment/reassignment with current/prior agent, actor, reason/status. | FK Fulfillment/Agent/prior row; partial unique active per fulfillment; history by rows. | FR-FUL-002; OQ-FUL-003/004, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### FulfillmentStatusHistory (fulfillment_status_history)

- Registry ID: ENT-216; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: FulfillmentStatusHistory / fulfillment_status_history | Append-only transition, actor/source/reason/time/correlation. | FK RESTRICT; unique event; legal transition in owner transaction. | FR-FUL-001/002; BR-SALES-003; OQ-FUL-001/003/004
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### DeliveryAttempt (delivery_attempts)

- Registry ID: ENT-217; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: DeliveryAttempt / delivery_attempts | Visit/handoff attempt; sequence, assignment, times, outcome/retry code and safe evidence ref. | Unique fulfillment+sequence; PII excluded; append-only. | FR-FUL-002; OQ-FUL-003/004, DATA-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### ProofOfDelivery (proofs_of_delivery)

- Registry ID: ENT-218; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: ProofOfDelivery / proofs_of_delivery | Restricted File/FileVersion association and collected/verified actor/time/type. | FK Attempt/File/FileVersion; controlled access/retention; no raw media in DB. | FR-FUL-002; OQ-FUL-003, DATA-001, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### PickupVerification (pickup_verifications)

- Registry ID: ENT-219; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PickupVerification / pickup_verifications | One-time keyed code digest, expiry, attempts, consume/revoke times. | FK Fulfillment; atomic one-use; no plaintext; attempt limits. | FR-FUL-001/002; NFR-SEC-001..005; OQ-FUL-003, DATA-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashRegister (cash_registers)

- Registry ID: ENT-220; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashRegister / cash_registers | Branch till code/name/location, active dates and audit. | Unique active branch+code; Branch FK; no mutable balance. | FR-FIN-001/005; BR-FIN-005; OQ-FIN-005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashSession (cash_sessions)

- Registry ID: ENT-221; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashSession / cash_sessions | Operator/register/currency period with opening/closing count and state/version. | Register/User/Employee refs; partial unique active register if policy; counts preserved. | FR-FIN-005; BR-FIN-005; OQ-FIN-005, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashCollection (cash_collections)

- Registry ID: ENT-222; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashCollection / cash_collections | One customer receipt linked to Payment/Order/Fulfillment and PaymentTransaction. | Unique operation; positive amount/currency; receipt exactly once; handover is not collection. | FR-FIN-001/005; BR-FIN-001/005; OQ-FIN-005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashMovement (cash_movements)

- Registry ID: ENT-223; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashMovement / cash_movements | Append-only custody transfer/outflow with typed endpoints, amount/currency, reason/actor. | Typed endpoint integrity; corrections compensate; balance check under lock; avoid unchecked polymorphic refs. | FR-FIN-005; BR-FIN-005; OQ-FIN-005/007
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashHandover (cash_handovers)

- Registry ID: ENT-224; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashHandover / cash_handovers | Declared agent/session-to-branch/register transfer, acceptance/count/status. | Typed endpoints; unique operation; custody event only. | FR-FIN-005; OQ-FIN-005, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashHandoverItem (cash_handover_items)

- Registry ID: ENT-225; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashHandoverItem / cash_handover_items | Allocated collection/movement item and amount. | Unique handover+source; sums match header/currency; no repeated transfer. | FR-FIN-005; OQ-FIN-005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashReconciliation (cash_reconciliations)

- Registry ID: ENT-226; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashReconciliation / cash_reconciliations | Count snapshot vs ledger for session/custody/currency/time. | Session/actor ref; formula reproducible; rerun is linked new version; immutable. | FR-FIN-005; BR-FIN-005; OQ-FIN-005, AUD-001
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashReconciliationItem (cash_reconciliation_items)

- Registry ID: ENT-227; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashReconciliationItem / cash_reconciliation_items | Optional denomination or movement comparison detail. | Unique parent+sequence/source; sums match count; preserve after signoff. | FR-FIN-005; OQ-FIN-005
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

### CashDiscrepancy (cash_discrepancies)

- Registry ID: ENT-228; owner: Payments, Fulfillment and Cash; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CashDiscrepancy / cash_discrepancies | Signed count/handover variance, classification, reviewer/state/resolution. | Reconciliation/handover FK; append resolution; no assumed employee liability. | FR-FIN-005; OQ-FIN-005, AUD-001/002
- Full source: [payments-fulfillment/entity-dictionary.md](../payments-fulfillment/entity-dictionary.md).

## 4.10 ? Marketing, Promotions and Loyalty

### MarketingCampaign (marketing_campaigns)

- Registry ID: ENT-229; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: MarketingCampaign / marketing_campaigns | Marketing; id UUID, code TEXT, bilingual names/descriptions, objective/type TEXT, starts/ends TIMESTAMPTZ, timezone TEXT, status, optional budget NUMERIC+currency, employee actor refs, timestamps/version. | PK; unique code; end>start; status/effective-time distinction; indexes status+window and responsible employee; archive not delete; OQ-MKT-001/004, OQ-AUD.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CampaignPromotion (campaign_promotions)

- Registry ID: ENT-230; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CampaignPromotion / campaign_promotions | campaign_id/promotion_id/version UUID, association status, display priority, optional effective range, attribution role. | Unique campaign+promotion+version; both parent FKs RESTRICT; prevents duplicate application; index promotion/campaign; historical association retained; FR-MKT-001/002, OQ-MKT-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CampaignChannel (campaign_channels)

- Registry ID: ENT-231; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CampaignChannel / campaign_channels | campaign_id UUID, channel_type TEXT, optional placement/tracking ID, effective schedule/timestamps, actor. | Unique campaign+channel+placement+version; controlled type; no delivery payload/secret; index channel+window; consent check separate; FR-MKT-001, OQ-ENG-002.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### Promotion (promotions)

- Registry ID: ENT-232; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Promotion / promotions | code, bilingual labels, category/activation/status, priority, effective range/timezone, usage restriction, draft/current version ref, audit/version. | Unique code; activation distinct from conditions/action; no duplicate via campaigns; status + effective index; referenced history archived; FR-MKT-001/002, OQ-MKT-001/004.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionVersion (promotion_versions)

- Registry ID: ENT-233; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionVersion / promotion_versions | promotion_id UUID, version_number INTEGER, publication status, effective range, config fingerprint BYTEA, published_by/time, algorithm/schema version. | Unique promotion+version; non-overlap effective versions; immutable after publish; index promotion+effective range; source for quote/order snapshots; OQ-MKT-001/004, OQ-AUD-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionCondition (promotion_conditions)

- Registry ID: ENT-234; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionCondition / promotion_conditions | version_id UUID, optional parent UUID, node_kind/operator/subject TEXT, typed scalar/list parameters, optional bounded JSONB, sequence. | Parent/version FKs; depth/node limits validated; type/operator CHECK; unique sibling sequence; version/tree index; no executable code; OQ-MKT-001/004.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionAction (promotion_actions)

- Registry ID: ENT-235; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionAction / promotion_actions | version_id UUID, action_type TEXT, sequence, basis TEXT, optional percent NUMERIC, amount/currency, cap, quantity INTEGER, product_variant UUID, multiplier/rule ref, rounding version. | Version FK; type-specific required fields and nonnegative/cap checks; unique sequence; query version+priority; immutable after publish; OQ-MKT-001/002, FIN-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionProduct (promotion_products)

- Registry ID: ENT-236; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionProduct / promotion_products | version_id, product_id or variant_id UUID, include/exclude BOOL, sequence. | Catalog typed FKs; exactly target type; unique version+target; exclusion precedence documented; target lookup index; no copied catalog master; OQ-CAT-001/002.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionCategory (promotion_categories)

- Registry ID: ENT-237; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionCategory / promotion_categories | version_id/category_id UUID, include/exclude, sequence. | Catalog FK; unique version+category; exclusion precedence; category lookup; semantics snapshot at quote, not duplicated; OQ-CAT-001/003.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionBranch (promotion_branches)

- Registry ID: ENT-238; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionBranch / promotion_branches | version_id/branch_id UUID, include/exclude, sequence/effective range. | Branch FK; unique version+branch; quote branch validated; branch lookup index; OQ-ORG-002, OQ-MKT-004.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionSegment (promotion_segments)

- Registry ID: ENT-239; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionSegment / promotion_segments | version_id/segment_id UUID, include/exclude, sequence. | Segment FK; unique version+segment; stale membership revalidated; segment lookup index; no consent inference; OQ-MKT-004, DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionStackingRule (promotion_stacking_rules)

- Registry ID: ENT-240; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionStackingRule / promotion_stacking_rules | version/group refs, compatibility mode, excluded group/version, priority, max count INTEGER, optional cap NUMERIC+currency. | Version and typed group refs; unique ordered pair; no contradictory cycles; check cap/count; compatibility lookup; immutable per version; OQ-MKT-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### PromotionRedemption (promotion_redemptions)

- Registry ID: ENT-241; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: PromotionRedemption / promotion_redemptions | promotion/version, optional coupon/code/reservation, customer/order, quote/order price component, campaign attribution, status, operation key, times/reversal ref. | Unique idempotent operation and promotion+order+action; one use record for automatic and coupon-based applications; FK PriceQuote/Order snapshots RESTRICT; usage indexes; append-only, no amount authority; OQ-MKT-001/004, SALES-003.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### Coupon (coupons)

- Registry ID: ENT-242; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Coupon / coupons | promotion/version UUID, code type, global/per-customer limits INTEGER, effective range, status, eligibility restrictions, audit. | Promotion FK; positive limits; active window; unique code definition scope; status/window index; configuration only, conditions not duplicated; OQ-MKT-001/004.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CouponCode (coupon_codes)

- Registry ID: ENT-243; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CouponCode / coupon_codes | coupon UUID, normalized public code or private digest BYTEA/key version, optional customer UUID, issue/expiry, status, batch ref, masked suffix, issuer. | Unique normalized code or digest scope; customer binding; code kind check; lookup/status indexes; secure generation, no plaintext private secret; OQ-MKT-004, DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CouponReservation (coupon_reservations)

- Registry ID: ENT-244; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CouponReservation / coupon_reservations | coupon/code/customer/CheckoutSession/PriceQuote/PromotionVersion UUIDs, quantity INTEGER, state, key, reserve/expiry/confirm/release timestamps. | Unique operation; positive quantity; typed ownership and status/date checks; partial active indexes; lock against usage limits; expiry transition; OQ-MKT-004, SALES-002, OPS.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CouponStatusHistory (coupon_status_history)

- Registry ID: ENT-245; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CouponStatusHistory / coupon_status_history | coupon/code UUID, prior/new status, actor, reason, source operation, occurred/recorded time. | Parent FK RESTRICT; unique source event; timeline index; append-only; code stored masked only; OQ-MKT-004, AUD-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CustomerSegment (customer_segments)

- Registry ID: ENT-246; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CustomerSegment / customer_segments | code, bilingual labels, type STATIC/DYNAMIC, active state, rule version UUID, evaluation schedule/time, description. | Unique code; no customer PII; active/type checks; status+schedule index; source rule version retained; OQ-MKT-004, DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### SegmentRule (segment_rules)

- Registry ID: ENT-247; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: SegmentRule / segment_rules | segment/version UUID, parent/group, subject/operator/type, typed params or bounded JSONB, sequence. | Parent/version FK; bounded tree, typed operator CHECK, unique sibling order; scheduled query indexes; no arbitrary execution/protected trait; OQ-MKT-004, ENG-002.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### CustomerSegmentMembership (customer_segment_memberships)

- Registry ID: ENT-248; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: CustomerSegmentMembership / customer_segment_memberships | segment/customer UUID, source, rule version, state, evaluated/effective/removed times, stale flag, optional actor/reason. | Unique current segment+customer; FKs CustomerProfile/Segment; status/time index; updates append history/overrides; membership is not consent; DATA-001/AUD.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyProgram (loyalty_programs)

- Registry ID: ENT-249; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyProgram / loyalty_programs | code, bilingual name, points display name, status/effective dates, enrollment, currency?, rule-version refs and audit. | Unique code; active uniqueness only if one-program rule approved; no tenant; referenced terms version retained; OQ-MKT-002/005, FIN-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyAccount (loyalty_accounts)

- Registry ID: ENT-250; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyAccount / loyalty_accounts | CustomerProfile/Program UUIDs, status, enrolled_at, optional tier projection, cached INTEGER point totals, version/lifecycle. | Unique customer+program; total is rebuildable from ledger; customer ownership; no mutable balance authority; OQ-MKT-002/005, DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyTransaction (loyalty_transactions)

- Registry ID: ENT-251; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyTransaction / loyalty_transactions | account UUID, kind, signed INTEGER or direction+magnitude, source type/ref, optional Order/Refund/Reward refs, original transaction, rule version, idempotency key, effective/recorded times, actor. | Unique source operation+kind; row-level point constraints; account/order/source indexes; append-only, compensating correction; no financial currency; OQ-MKT-002/003.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyPointLot (loyalty_point_lots)

- Registry ID: ENT-252; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyPointLot / loyalty_point_lots | account/earn transaction UUIDs, original INTEGER quantity, remaining/reserved projection, earned/expires instants, expiry policy version. | Unique earn transaction; quantity nonnegative; expiry index; balance from allocations/transactions; immutable source lot; OQ-MKT-002/005.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyPointAllocation (loyalty_point_allocations)

- Registry ID: ENT-253; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyPointAllocation / loyalty_point_allocations | point_lot and redemption/expiry/reversal transaction UUIDs, quantity INTEGER, allocation time, optional prior allocation. | Same account across refs; unique txn+lot+kind; sum allocations ≤ source transaction/lot; FEFO index; append-only; OQ-MKT-002/005.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyPointReservation (loyalty_point_reservations)

- Registry ID: ENT-254; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyPointReservation / loyalty_point_reservations | account, checkout/quote/reward refs, INTEGER quantity, status, operation key, reserve/expiry/confirm/release timestamps/version. | Unique operation; positive quantity; partial active index; lot allocations locked; expire/release once; OQ-MKT-002/005, SALES-002.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyEarningRule (loyalty_earning_rules)

- Registry ID: ENT-255; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyEarningRule / loyalty_earning_rules | program/version, spend basis, points rate INTEGER/ratio, currency, minimum amount, product/category/branch restrictions, multipliers, rounding, dates. | Unique program+version; amounts nonnegative and currency explicit; effective index; immutable after use; OQ-MKT-002/005, FIN-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyRedemptionRule (loyalty_redemption_rules)

- Registry ID: ENT-256; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyRedemptionRule / loyalty_redemption_rules | program/version, minimum/increment INTEGER, points/value rate, currency, max amount/percentage, eligibility targets, rounding, dates. | Unique program+version; positive rates/caps; effective index; accepted rate snapshot; OQ-MKT-001/002/005, FIN-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyTier (loyalty_tiers)

- Registry ID: ENT-257; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyTier / loyalty_tiers | program UUID, code, bilingual labels, rank, metric, threshold, period, upgrade/downgrade config, status/dates. | Unique program+code/rank; valid thresholds/period; current-tier partial index; no hardcoded example thresholds; OQ-MKT-005.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyTierBenefit (loyalty_tier_benefits)

- Registry ID: ENT-258; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyTierBenefit / loyalty_tier_benefits | tier UUID, benefit type, rule/promotion version ref, multiplier/eligibility, effective dates/version. | Typed benefit reference; unique tier+benefit+version; effective index; cannot duplicate same promotion benefit; OQ-MKT-001/005.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyTierHistory (loyalty_tier_history)

- Registry ID: ENT-259; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyTierHistory / loyalty_tier_history | account UUID, previous/new tier, metric snapshot, qualification period/rule version, effective time, reason/source/actor. | Unique account+source transition; account+time index; append-only; current tier is projection; OQ-MKT-005, AUD.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### LoyaltyAdjustment (loyalty_adjustments)

- Registry ID: ENT-260; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: LoyaltyAdjustment / loyalty_adjustments | account, type, requested INTEGER points/reason/actor/time, approval status/actor/time, posted transaction ref, idempotency. | Unique source operation; approval actor differs from requester where policy requires; pending index; posted row reconciles exactly one ledger tx; OQ-MKT-003, AUD.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### Reward (rewards)

- Registry ID: ENT-261; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Reward / rewards | code, bilingual labels, type, points cost INTEGER, optional Catalog variant/Promotion refs, tier/branch scope, availability/limits/status/version. | Unique code; positive points; Catalog/Promotion FKs; active availability index; no duplicate product; OQ-MKT-005, INV-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### RewardRedemption (reward_redemptions)

- Registry ID: ENT-262; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: RewardRedemption / reward_redemptions | reward/customer/account, checkout/order, point reservation/transaction refs, config snapshot, state, expiry/confirm/cancel times. | Unique idempotent operation; qty/status checks; pending index; fulfillment and ledger are distinct owner facts; OQ-MKT-002/005.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### ReferralProgram (referral_programs)

- Registry ID: ENT-263; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: ReferralProgram / referral_programs | code, bilingual name, effective dates, eligibility/event, reward configuration ref, limits/status/version. | Unique code; valid window; active index; conditional proposed capability; OQ-MKT-004, SALES-003.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### ReferralCode (referral_codes)

- Registry ID: ENT-264; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: ReferralCode / referral_codes | program/referrer UUID, normalized code, status, issued/expiry times. | Unique normalized code; referrer FK; code lookup; no invasive source tracking; OQ-MKT-004, DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### Referral (referrals)

- Registry ID: ENT-265; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: Referral / referrals | program/code/referrer/referred customer refs, attributed time, qualifying Order ref, state/time, rejection reason/source. | No self-referral; unique referred customer+program attribution candidate; qualifying event unique; customer/qualification indexes; restricted PII; OQ-MKT-004, SALES-003.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### ReferralReward (referral_rewards)

- Registry ID: ENT-266; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: ReferralReward / referral_rewards | referral/beneficiary UUID, reward type/config snapshot, optional LoyaltyTransaction/CouponCode ref, status/times/reversal. | Unique referral+beneficiary+reward slot; typed issued reward; pending index; correction by reversal; OQ-MKT-003/004, AUD.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### GiftCardProduct (gift_card_products)

- Registry ID: ENT-267; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: GiftCardProduct / gift_card_products | code, bilingual labels, optional Catalog variant, fixed/configurable denomination NUMERIC, currency, min/max, issue/expiry policy, status. | Unique code; positive amount, min≤max, currency; active index; conditional on legal/finance approval; OQ-FIN-001/002/007.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### GiftCard (gift_cards)

- Registry ID: ENT-268; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: GiftCard / gift_cards | product/issuance/order/verified Payment refs, code_digest BYTEA/key version, masked ID, purchaser/owner refs, original value/currency, status/times. | Unique digest+key version; amount positive; owner/status indexes; no plaintext code; balance derived from ledger; conditional future; DATA-001.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### GiftCardTransaction (gift_card_transactions)

- Registry ID: ENT-269; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: GiftCardTransaction / gift_card_transactions | card UUID, kind, direction, positive NUMERIC/currency, Order/PaymentAllocation/Refund refs, original transaction, unique operation, effective/recorded time, actor. | Unique source operation; currency matches card; balance cannot go negative; append-only; source/card indexes; no accounting claim; OQ-FIN-001/002/007.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

### GiftCardReservation (gift_card_reservations)

- Registry ID: ENT-270; owner: Marketing, Promotions and Loyalty; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: GiftCardReservation / gift_card_reservations | card/checkout/quote refs, amount/currency, status, key and reserve/expiry/confirm/release times/version. | Unique operation; amount positive; card currency match; partial active index; serialized balance check; conditional future; OQ-FIN-003/004, SALES-002.
- Full source: [marketing-loyalty/entity-dictionary.md](../marketing-loyalty/entity-dictionary.md).

## 4.11 ? Content, Engagement and Infrastructure

### ContentPage (content_pages)

- Registry ID: ENT-271; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 1 ContentPage → content_pages / Content | page_key varchar(100), bilingual names varchar(200), page_type/status text, current_version_id uuid?, actor IDs?, created/updated/archived timestamptz | PK id; unique page_key; same-page composite current-version FK; page_type registry; published pointer only to PUBLISHED version; RESTRICT; page key lookup | Stable identity; archived not deleted. Public metadata. FR-CONT-001 PROPOSED; SCR-007.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ContentPageVersion (content_page_versions)

- Registry ID: ENT-272; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 2 ContentPageVersion → content_page_versions / Content | page_id uuid, version_number integer, state text, body/SEO text?, sections_config jsonb, actor IDs?, created/published/scheduled timestamptz?, row_version integer | PK; FK page; unique page/version and page/id; positive version; scheduled/published state checks; page/state/time index | Draft mutable; published immutable; public content. FR-CONT-001; OQ-ADM-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ContentSection (content_sections)

- Registry ID: ENT-273; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 3 ContentSection → content_sections / Content | version_id uuid, type text, display_order integer, bilingual title/description?, enabled boolean, configuration jsonb, typed banner/collection/category/promotion UUIDs? | FK version/typed targets RESTRICT; unique version/order; type-to-reference CHECK; version/order index | Recreated with draft version; bounded config only. FR-CONT-001; OQ-CAT/MKT.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### Banner (banners)

- Registry ID: ENT-274; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 4 Banner → banners / Content | code, bilingual title/description/CTA, file_id uuid, destination kind, typed target UUIDs?, external_url?, status, actors/times | Unique code; File FK RESTRICT; typed target FKs; exactly-one-target CHECK; URL HTTPS/host validation; status index | Draft/published/archive; external-facing. FR-CONT-001; OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### BannerPlacement (banner_placements)

- Registry ID: ENT-275; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 5 BannerPlacement → banner_placements / Content | banner_id uuid, placement_key, branch_id uuid?, priority integer, enabled, starts/ends timestamptz, timezone_name | FKs Banner/Branch; unique banner/placement/branch with NULL treated as equal; end>start; active placement index; branch NULL=global | BannerBranch consolidated here; branch targeting is display only. OQ-ORG-004.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### Collection (collections)

- Registry ID: ENT-276; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 6 Collection → collections / Content | code, bilingual name/description, cover_file_id uuid?, type, state, rule_config jsonb?, order, effective dates, actors | Unique code; File FK; type/rule consistency; range check; published lookup index | Curated/dynamic; no price/stock copy. FR-CONT-001/006.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CollectionProduct (collection_products)

- Registry ID: ENT-277; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 7 CollectionProduct → collection_products / Content | collection_id/product_id UUID, display_order, effective dates? | FKs Collection and Catalog Product RESTRICT; unique collection/product and collection/order; product lookup | Membership ends/archive; product data owned by Catalog. FR-CAT-006.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ContentPublication (content_publications)

- Registry ID: ENT-278; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 8 ContentPublication → content_publications / Content | page/version IDs, operation/status, effective_at, timezone?, actor, idempotency ref?, reason, applied_at | FKs page/version/User/IdempotencyKey; unique source operation; page/effective index; valid transition check | Append-only publication/rollback record. BR-AUD-001; OQ-AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequest (custom_requests)

- Registry ID: ENT-279; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 9 CustomRequest → custom_requests / Custom Creations | request_number, customer_profile_id, branch_id?, occasion/type, current_version_id?, assigned_employee_id?, state, timestamps | Unique number; FKs CustomerProfile/Branch/Employee; same-request current-version invariant; customer/time and state/branch indexes | Customer-owned lifecycle; PII. FR-CUSTOM-002, BR-CUS-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequestVersion (custom_request_versions)

- Registry ID: ENT-280; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 10 CustomRequestVersion → custom_request_versions / Custom | request_id, version_number, source, brief/dietary/allergen notes, servings, requested date/time/timezone, budget NUMERIC/currency?, actor/time, supersedes_id? | FK request/User/self; unique request/version; positive servings; paired amount/currency; index request/time | Append after submit/quote reference; sensitive personal/dietary data. OQ-CUSTOM-003/004, DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequestAttachment (custom_request_attachments)

- Registry ID: ENT-281; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 11 CustomRequestAttachment → custom_request_attachments / Custom | custom_request_version_id uuid?, custom_request_message_id uuid?, file_id uuid, purpose, actor/time, removal? | FKs version/message/File RESTRICT; CHECK exactly one request owner; unique typed owner/file/purpose; File scan index | Private typed attachment, not binary. FR-CUSTOM-002/FR-ENG-003; OQ-CUSTOM-004.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequestMessage (custom_request_messages)

- Registry ID: ENT-282; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 12 CustomRequestMessage → custom_request_messages / Custom | request_id, sender_user_id, visibility, body text, created_at, supersedes_id? | FK request/User/self; visibility registry; request/time index | Append-only; internal notes restricted. FR-ENG-003; OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequestStatusHistory (custom_request_status_history)

- Registry ID: ENT-283; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 13 CustomRequestStatusHistory → custom_request_status_history / Custom | request_id, from/to status, actor, reason, source operation, occurred/recorded times | FK request/User; unique source event; request/time index; allowed state graph transactional | Immutable lifecycle evidence; RESTRICT. FR-CUSTOM-002/003, AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomRequestFeasibilityAssessment (custom_request_feasibility_assessments)

- Registry ID: ENT-284; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 14 CustomRequestFeasibilityAssessment → custom_request_feasibility_assessments / Custom | request_version_id, branch_id, version, result, requested time, owner refs, safe evidence jsonb, actor/time/expiry | FKs request version/Branch/User; unique request-version/branch/version; expiry>time; query branch/result/expiry | **Justified addition**; immutable assessment, not reservation. BR-PROD-005; OQ-PROD/INV/FUL.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### Quotation (quotations)

- Registry ID: ENT-285; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 15 Quotation → quotations / Custom | quote_number, request/customer/branch IDs, current/accepted version IDs?, assigned employee, status, row_version, timestamps | Unique number; FKs request/customer/branch/employee; composite same-quote version pointers; status/time index | Stable identity; accepted terms preserved. FR-CUSTOM-003; OQ-CUSTOM-001..003.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### QuotationVersion (quotation_versions)

- Registry ID: ENT-286; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 16 QuotationVersion → quotation_versions / Custom | quote_id, version, request/feasibility IDs, currency, subtotal/discount/tax/delivery/total/deposit/remaining NUMERIC, terms, validity, actor/time | Unique quote/version; FKs; positive version; nonnegative amounts; end>start; totals and line sums transactional; valid_until index | Draft mutable then immutable when issued; commercial PII. BR-CUSTOM-001; OQ-FIN.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### QuotationItem (quotation_items)

- Registry ID: ENT-287; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 17 QuotationItem → quotation_items / Custom | version_id, line_no, product/variant IDs?, item_kind, description, quantity NUMERIC, unit_price/line/discount/tax/total NUMERIC, currency, config jsonb | FK version and optional Catalog refs; unique version/line; quantity>0; amounts>=0; total reconcile transactionally | Immutable with issued version; internal cost not exposed. FR-CUSTOM-003.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### QuotationAcceptance (quotation_acceptances)

- Registry ID: ENT-288; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 18 QuotationAcceptance → quotation_acceptances / Custom | quote/version/customer IDs, accepted_at, terms hash bytea, method, idempotency ref, sales_order_id? unique | FKs quote/version/customer/Order/IdempotencyKey; unique operation, one effective acceptance, one Order link; version/customer match | Append-only acceptance evidence; sensitive commercial data. BR-CUSTOM-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### QuotationStatusHistory (quotation_status_history)

- Registry ID: ENT-289; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 19 QuotationStatusHistory → quotation_status_history / Custom | quotation_id, from/to state, version_id?, actor, reason, source key, timestamps | FKs quote/version/User; unique source; quote/time index; transition graph | Immutable, retention-bound. OQ-CUSTOM-001..003; OQ-AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### CustomerFavorite (customer_favorites)

- Registry ID: ENT-290; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 20 CustomerFavorite → customer_favorites / Engagement | customer_profile_id, product_id, created_at, removed_at? | FKs CustomerProfile/Product RESTRICT; unique active customer/product; customer/time index | Customer-owned relation; hide archived Product without cascade. FR-CUS-003 DESIGN_DERIVED.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ProductReview (product_reviews)

- Registry ID: ENT-291; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 21 ProductReview → product_reviews / Engagement | customer/product IDs, qualifying_order_item_id?, published/latest version IDs, state, created/updated/withdrawn times | FKs CustomerProfile/Product/OrderItem; unique verified item if policy approved; version pointers same review; product/state index | Current public review projection; personal data. FR-ENG-001; OQ-ENG-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ProductReviewVersion (product_review_versions)

- Registry ID: ENT-292; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 22 ProductReviewVersion → product_review_versions / Engagement | review_id, version, rating smallint, text, language, state, actor/time, supersedes_id? | FK review/User/self; unique review/version; rating 1..5; moderation index | Immutable submitted revision. OQ-ENG-001; OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ReviewAttachment (review_attachments)

- Registry ID: ENT-293; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 23 ReviewAttachment → review_attachments / Engagement | review_version_id, file_id, order, added/removed timestamps | FKs ReviewVersion/File RESTRICT; unique version/file; ordering index | Public only with approved version and clean File. OQ-ENG-001/DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ReviewModerationHistory (review_moderation_history)

- Registry ID: ENT-294; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 24 ReviewModerationHistory → review_moderation_history / Engagement | review/version IDs, prior/new state, moderator, reason, safe note, times, source key | FKs Review/Version/Employee/User; unique source; queue and review/time indexes | Append-only; privileged moderation note. BR-AUD-001; OQ-ENG-001/AUD-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ReviewReply (review_replies)

- Registry ID: ENT-295; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 25 ReviewReply → review_replies / Engagement | review_id, employee_id, body, state, created_at, supersedes_id? | FKs Review/Employee/self; review/state index; one active public reply partial unique | Append/correct by new row; public business response. FR-ENG-001; OQ-ENG-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ReviewReport (review_reports)

- Registry ID: ENT-296; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 26 ReviewReport → review_reports / Engagement | review_id, reporter_customer_id, reason, description?, state, resolver?, times | FKs Review/Customer/User; unique reporter/review/open; state/time moderation index | Report is allegation; restricted reporter PII. FR-ENG-001, OQ-ENG-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationTemplate (notification_templates)

- Registry ID: ENT-297; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 27 NotificationTemplate → notification_templates / Notifications | key, purpose, channel, language, active_version_id?, status, actors/times | Unique key/purpose/channel/language; typed version FK; active version belongs to template; status index | Stable config identity; no arbitrary code. OQ-ENG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationTemplateVersion (notification_template_versions)

- Registry ID: ENT-298; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 28 NotificationTemplateVersion → notification_template_versions / Notifications | template_id, version, subject/body, allowed variables jsonb, state, checksum, actors/times | FK template/User; unique template/version; checksum size; published content immutable | Historical render source; may contain personal data only after render. FR-ENG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### Notification (notifications)

- Registry ID: ENT-299; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 29 Notification → notifications / Notifications | type_code, purpose, source event/owner, template_version_id?, resource ref, correlation, created/expiry | FK template version; unique source/type; type code registry; created/source index | Logical event, minimal data. FR-ENG-002/003.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationRecipient (notification_recipients)

- Registry ID: ENT-300; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: Customer owned/reference.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 30 NotificationRecipient → notification_recipients / Notifications | notification_id, recipient_user_id, customer_profile_id?, snapshot?, read/dismiss/expire times | FKs Notification/User/Customer; unique notification/user; unread index | Customer/internal isolation; content retention. FR-ID-004; OQ-ENG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationPreference (notification_preferences)

- Registry ID: ENT-301; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 31 NotificationPreference → notification_preferences / Notifications | user_id, purpose/category, channel, enabled, effective_at, consent_id?, source, supersedes_id? | FKs User/UserConsent/self; unique current user/purpose/channel partial; history index | Technical preference history, not legal consent. FR-CUS-004; OQ-ENG-002/ID-005.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationDelivery (notification_deliveries)

- Registry ID: ENT-302; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 32 NotificationDelivery → notification_deliveries / Notifications | recipient_id, channel, provider ref?, safe destination hash/mask, state, schedule/attempt/delivery times, message ID?, row_version | FK recipient; unique logical recipient/channel; state/time and provider ID indexes | Mutable projection over attempts; no raw address/token. OQ-ENG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationDeliveryAttempt (notification_delivery_attempts)

- Registry ID: ENT-303; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 33 NotificationDeliveryAttempt → notification_delivery_attempts / Notifications | delivery_id, attempt_no, op key, provider ref, times, outcome, safe error, message ID | FK delivery; unique delivery/attempt and operation key; pending/time index | Append-only attempt; provider details restricted. NFR-IDEMP-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### NotificationProviderEvent (notification_provider_events)

- Registry ID: ENT-304; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 34 NotificationProviderEvent → notification_provider_events / Notifications | provider key/event ID, delivery/attempt refs, type, provider/received times, signature result, digest, allow-list | FK delivery/attempt; unique provider/event; delivery/time index | Normalized callback evidence, no raw payload by default. OQ-ENG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### DeviceToken (device_tokens)

- Registry ID: ENT-305; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 35 DeviceToken → device_tokens / Notifications | user_id, token_hash, encrypted token/ref?, platform/provider, key version, state/times | FK User; unique active token hash; owner/status index | Revoke on logout/account switch; secret-classified. FR-ID-004, OQ-ID-007/DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportTicket (support_tickets)

- Registry ID: ENT-306; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted financial.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 36 SupportTicket → support_tickets / Support | number, customer, category?, branch?, typed order/custom/payment ref?, subject, priority/state, actors/times, SLA snapshot? | Unique ticket number; FKs owners; max one primary related ref CHECK; queue/customer indexes | Case not source financial/order state; PII. FR-ENG-003.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportCategory (support_categories)

- Registry ID: ENT-307; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 37 SupportCategory → support_categories / Support | code, bilingual labels, enabled, order, timestamps | Unique code; enabled/order index | Controlled lookup; taxonomy proposed. OQ-ADM-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportMessage (support_messages)

- Registry ID: ENT-308; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 38 SupportMessage → support_messages / Support | ticket, sender User, visibility, body, created_at, supersedes_id? | FKs ticket/User/self; visibility check; ticket/time index | Append-only, internal note access restricted. FR-ENG-003, DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportAttachment (support_attachments)

- Registry ID: ENT-309; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 39 SupportAttachment → support_attachments / Support | message_id, file_id, added_by, created/removed data | FKs Message/File/User; unique message/file | Private via ticket scope and clean File; OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportAssignment (support_assignments)

- Registry ID: ENT-310; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 40 SupportAssignment → support_assignments / Support | ticket/employee/assigner/branch IDs, state, assigned/released times, reason, op key | FKs ticket/Employee/User/Branch; unique active ticket partial; employee/state index | Append history, not authorization. BR-ORG-003.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportStatusHistory (support_status_history)

- Registry ID: ENT-311; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 41 SupportStatusHistory → support_status_history / Support | ticket, from/to state, actor, reason, source key, timestamps | FKs ticket/User; unique source; ticket/time index | Immutable lifecycle. BR-AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportSlaPolicy (support_sla_policies)

- Registry ID: ENT-312; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 42 SupportSlaPolicy → support_sla_policies / Support | code/version, category/priority/branch scope, response/resolve intervals, calendar/timezone, effective dates | FK Category/Branch; unique code/version; positive intervals; effective index | Proposed advanced extension; ticket snapshots policy. OQ-OPS-001/ORG-004.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SupportSatisfactionSurvey (support_satisfaction_surveys)

- Registry ID: ENT-313; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 43 SupportSatisfactionSurvey → support_satisfaction_surveys / Support | ticket/customer, round, rating, comment?, invited/submitted/expiry times | FKs Ticket/Customer; unique ticket/customer/round; rating range | Optional voluntary answer; retention/privacy bound. FR-ENG-003 PROPOSED.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### File (files)

- Registry ID: ENT-314; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 44 File → files / Shared Files | purpose/classification, visibility, uploader?, current_version_id?, state, created/updated/archive/delete request | FK User; composite current version; classification/state indexes | Stable logical file; no binary; privacy-sensitive metadata. NFR-MEDIA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### FileVersion (file_versions)

- Registry ID: ENT-315; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 45 FileVersion → file_versions / Shared Files | file_id, version, opaque storage ref/generation, MIME, size bigint, SHA256 bytea, safe filename?, actor/time | FK File/User; unique file/version and object generation; size/digest checks | Immutable content pointer; no provider URL/public secret. OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### FileVariant (file_variants)

- Registry ID: ENT-316; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 46 FileVariant → file_variants / Shared Files | file_version_id, profile, storage ref, MIME/dimensions/size/hash, state/time | FK version; unique version/profile; positive dimensions/size; profile index | Derived artifact; same access rules as source. NFR-MEDIA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### FileScanResult (file_scan_results)

- Registry ID: ENT-317; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 47 FileScanResult → file_scan_results / Shared Files | version_id, scanner/engine/signature version, outcome, start/end, safe finding, op key | FK version; unique operation; version/outcome/time index | Append scan attempts; clean applies only to exact digest. OQ-CUSTOM-004.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### AuditEvent (audit_events)

- Registry ID: ENT-318; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 48 AuditEvent → audit_events / Audit | actor kind/User?, action, resource kind/id, branch?, outcome/reason, safe before/after jsonb, occurred/recorded, request/correlation, schema version | FK User/Branch; unique event ID; time/actor/action/resource/correlation indexes; payload bound | Append-only; no secret; retention legal review. FR-AN-002, BR-AUD-001, NFR-LOG-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### AuditReview (audit_reviews)

- Registry ID: ENT-319; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 49 AuditReview → audit_reviews / Audit | reviewer, scope/range/filter digest, state, finding/disposition, times | FK User; review scope/time index | Restricted review record, no event copy. OQ-AUD-002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### AuditAlert (audit_alerts)

- Registry ID: ENT-320; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 50 AuditAlert → audit_alerts / Audit | rule/version, severity, event/resource ref, state, assignee, disposition, times | FK AuditEvent/User; unique rule/event; pending severity/time index | Signal only; not finding or auto-block. OQ-AUD-001/002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### OutboxDeliveryAttempt (outbox_delivery_attempts)

- Registry ID: ENT-321; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 51 OutboxDeliveryAttempt → outbox_delivery_attempts / Reliability | outbox_event_id uuid, consumer_key, attempt_no, lease/correlation, timestamps, outcome/error, acknowledgement ref | FK to shared DomainEventOutbox RESTRICT; unique event/consumer/attempt; retry index | Shared DomainEventOutbox dispatch evidence; replay retained. NFR-TX-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### ProcessedEvent (processed_events)

- Registry ID: ENT-322; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Restricted audit/operations.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 52 ProcessedEvent → processed_events / Reliability | consumer_key, event_id uuid, schema version, state/result ref/error, start/complete/lease | FK event_id to shared DomainEventOutbox RESTRICT; unique consumer/event; state/lease index | Consumer dedupe with local effect transaction. NFR-IDEMP-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### BackgroundJobRun (background_job_runs)

- Registry ID: ENT-323; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 53 BackgroundJobRun → background_job_runs / Operations | type/version, operation key, state/count, created/scheduled/start/finish/lease, correlation, safe error/resource | unique type/operation; state/next time and expired lease indexes | Tracking only, not queue. OQ-OPS-001/002.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SystemSetting (system_settings)

- Registry ID: ENT-324; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: Branch scoped/reference; verify FK/scope; customer ownership: No direct customer owner stated.
- Data class: Restricted credential/token.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 54 SystemSetting → system_settings / Configuration | key, scope, branch_id?, value type/schema code, current_version_id?, enabled, row_version, actors/times | unique key/scope with NULL branch treated as equal; scope/Branch check; composite version FK; current lookup | Stable identity; secrets forbidden. OQ-ADM-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### SystemSettingVersion (system_setting_versions)

- Registry ID: ENT-325; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 55 SystemSettingVersion → system_setting_versions / Configuration | setting_id, version, bounded value jsonb, effective/expiry, actor, reason, rollback ref | FK Setting/User/self; unique setting/version; end>start; effective index | Immutable typed value history. BR-AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### RetentionPolicy (retention_policies)

- Registry ID: ENT-326; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Internal; finer class not stated.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 56 RetentionPolicy → retention_policies / Governance | category/owner/trigger/duration/action, legal hold rule, version/effective interval, approver/reason | unique category/version; date checks; effective index | No default legal duration; versioned. OQ-DATA-001/AUD-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

### DataPrivacyRequest (data_privacy_requests)

- Registry ID: ENT-327; owner: Content, Engagement and Infrastructure; design status: PROPOSED.
- Branch scope: No direct branch scope stated; customer ownership: No direct customer owner stated.
- Data class: Personal/customer; retention review.
- Declared columns, native type hints, keys, constraints, lifecycle and traceability: 57 DataPrivacyRequest → data_privacy_requests / Governance | user/customer, request type/state/verification, reviewer, reason, restriction/hold ref, export File?, lifecycle times | FKs User/Customer/Employee/File; request state checks; customer/state/time index | Restricted personal workflow; no automatic deletion. OQ-DATA-001.
- Full source: [content-notifications-audit/entity-dictionary.md](../content-notifications-audit/entity-dictionary.md).

## Completeness statement

Some source dictionaries fully spell out columns and native types; others use grouped fields or prose, leaving defaults, nullability, numeric precision, or exact FKs undecided. This is not a validated executable Prisma schema. The remaining column-level gaps must be resolved for each domain before its migration.
