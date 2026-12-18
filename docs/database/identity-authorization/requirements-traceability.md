# Identity and Authorization Requirements Traceability

> **Source of truth:** Existing business requirement classifications and open-question status remain authoritative. Phase 4.2 documents a proposed design; it does not change or close an ID.

## Functional requirements

| Requirement ID | Existing class | Design response | Open decision / note |
| --- | --- | --- | --- |
| FR-ID-001 | DESIGN_DERIVED | User principal, email/phone identifiers, local credential, and exact-version consent evidence are represented. Name remains with the future customer profile. Password confirmation is never persisted. | OQ-ID-001/002/005/006. |
| FR-ID-002 | DESIGN_DERIVED | Login lookup can use a canonical email or phone identifier; server-tracked sessions record Remember Me as a choice, not a duration. | Phone login/uniqueness and Remember Me lifetime unresolved under OQ-ID-002/004. |
| FR-ID-003 | DESIGN_DERIVED | Email-targeted PasswordResetToken with a one-way verifier, expiry, single-use state, revocation, and cooldown query path. | OQ-ID-003/008/009 define expiry, cooldown, abuse response. |
| FR-ID-004 | APPROVED | Protected customer actions require an authenticated User; the identity table is not a cart/order authorization substitute. | Ownership and domain permissions still checked by each owning module. |
| FR-ID-005 | APPROVED | Guest is not persisted as User, Role, or assignment. | Public browse remains outside identity persistence. |
| FR-ID-006 | PROPOSED | UserIdentifier verification state plus revocable UserSession/RefreshToken model. | Verification method and session/token policy remain open. |
| FR-ID-007 | TBD | Schema can represent versioned contacts, credential policy, expiry/rotation, and versioned consent. | No related policy is marked final. |
| FR-CUS-001 | PROPOSED | Customer profile references users.id; profile/name/address fields are defined separately in [Phase 4.3](../customers-employees-branches/README.md), not in this phase. | OQ-DATA-001; Customer Management owns profile fields. |
| FR-CUS-002 | PROPOSED | Delivery-address data, default selection, and address ownership are outside this schema; Customer Management specifies them in [Phase 4.3](../customers-employees-branches/README.md). | OQ-DATA-001; [Phase 4.8 Sales](../cart-orders-pricing/order-addresses-schema.md) proposes the immutable order-time address snapshot; retention remains open. |
| FR-CUS-003 | DESIGN_DERIVED | Favorites are not identity records and are not modeled here; future Customer/Catalog ownership defines them. | They remain outside Phase 4.3's 11 entities as well. |
| FR-CUS-004 | PROPOSED | Consent/privacy evidence is purpose-specific and append-only, with retention not invented. | Purpose, legal basis, retention, deletion, and withdrawal unresolved. |
| FR-ORG-001 | APPROVED | Business-wide role scope is implicit within one business; no tenant/business key. | Preserves ADR 001. |
| FR-ORG-002 | PROPOSED | Branch identity, address, contacts, operating hours, and lifecycle belong to the Organization-owned model specified in [Phase 4.3](../customers-employees-branches/README.md), not Identity. | The Phase 4.2 set does not introduce a branch table. |
| FR-ORG-003 | PROPOSED | UserRoleAssignment supports branch-scoped roles; `branch_id` references Organization Branch, while EmployeeBranchAssignment separately records membership in [Phase 4.3](../customers-employees-branches/README.md). | OQ-ORG-003; both facts may be required for staff access, and neither implies the other. |
| FR-ORG-004 | TBD | Branch authorization is server-side and independent of customer branch-selection behavior. | OQ-ORG-001; does not decide branch discovery/default selection. |
| FR-AN-002 | PROPOSED | Identity-owned SecurityEvent records selected sensitive account/access events and emits through a future contract. | OQ-AUD-001/002; not a new central AuditLog. |

## Business rules and role proposals

| Source | Existing status | Preserved design implication |
| --- | --- | --- |
| BR-CUS-001 | PROPOSED | A role grant never replaces per-resource customer ownership verification. |
| BR-ORG-001 | APPROVED | Single business/multiple branches; no tenant ID, tenant middleware, or SaaS scope. |
| BR-ORG-003 | PROPOSED | Branch context is verified server-side from active assignment; client-supplied branch IDs are untrusted. |
| BR-ORG-004 | TBD | Branch selection/pricing/availability remain outside this schema. |
| BR-AUD-001 | PROPOSED | Sensitive changes need actor/action/target/time/reason as appropriate; secrets/raw payment details excluded. |
| User roles / permissions matrix | All candidate grants PROPOSED | Dynamic role model and resource.action permissions are not an approved catalogue. Proposed role codes are not seed data; no Guest role. |

The candidate Super Admin and initial employee-role set reproduce the proposed user-roles document and the Phase 4.2 brief. They do not finalize fixed/system roles, custom role creation, approval thresholds, or initial assignments.

## Non-functional/security requirements

| Requirement | Existing class | Design application |
| --- | --- | --- |
| NFR-SEC-001 | PROPOSED | Deny by default, authenticate active user/session, resolve active permissions, scope, then independently check ownership/domain rules. |
| NFR-SEC-002 | PROPOSED | Argon2id candidate; no plaintext passwords, raw tokens, OTP values, or TOTP plaintext. |
| NFR-SEC-003 | PROPOSED | Role/permission, branch scope, and security event evidence for privileged operations. |
| NFR-SEC-004 | PROPOSED | Collect minimal identifier/session metadata; legal purpose and retention decisions remain open. |
| NFR-SEC-005 | PROPOSED | TLS/secret management/provider security remain deployment controls; MFA secret keys are external to DB. |
| NFR-DATA-001 | PROPOSED | FKs, uniqueness, local checks, transaction locks, and ownership validation protect identity invariants. |
| NFR-LOG-001 | APPROVED | Preserve existing structured Pino logging and request tracking; do not alter logging code. |
| NFR-LOG-002 | PROPOSED | Business/security history stays distinct from operational logs and excludes secrets. |
| NFR-API-001 / NFR-LOC-001 | APPROVED | No HTTP behavior, API versioning, validation, or bilingual response envelope changed. |
| NFR-ERR-001 | APPROVED | Database errors must later map through safe existing exception handling, not expose SQL. |
| NFR-BACKUP-001 / NFR-TEST-001 | PROPOSED | Encrypted, restorable backups and independent-connection transaction/concurrency tests are later acceptance work; numeric recovery targets are TBD. |

## Workflows and architecture

- **WF-001 — Customer registration and authentication:** identity+identifier+credential+consent rows should commit without partial account state; email/SMS send only after commit. Unverified sign-in behavior stays open.
- **WF-002 — Password recovery:** public responses do not disclose account existence; proof is bounded and single-use as a proposed policy; credential change revokes sessions in one transaction.
- **WF-003 — Guest browsing:** guest is an unauthenticated visitor; no persisted guest principal/role.
- **Domain boundaries:** Identity owns credentials and authorization decisions; Customer owns profile/address data; Organization owns Employee/Branch data; Audit owns cross-domain review/read projections.
- **Module dependencies:** no module writes another module's records directly. Identity references the proposed Branch and uses profile/employee contracts in [Phase 4.3](../customers-employees-branches/README.md) without importing their persistence models.
- **ADR 001:** accepted topology remains single business with branches.
- **ADR 002 / Phase 4.1:** UUID/naming/data/transaction/security standards are proposed; PostgreSQL/Prisma are still unconfigured.
- **Existing runtime:** NestJS, request context, bilingual responses, API versioning, security middleware, and Vitest stay unchanged.

## Open-question trace

The full register and blockers are listed in [open decisions](open-decisions.md). All source statuses remain OPEN/OWNER DECISION REQUIRED:

- OQ-ID-001, OQ-ID-002, OQ-ID-003, OQ-ID-004, OQ-ID-005, OQ-ID-006, OQ-ID-007, OQ-ID-008, and OQ-ID-009 — email/phone verification, recovery expiry, Remember Me/session duration, consent versions, password/MFA policy, rotation/revocation, cooldown, recovery abuse/account enumeration.
- OQ-ORG-003/004 and OQ-ADM-001 — employee branch assignments/approvals, role/permission administration, and admin workflow authority.
- OQ-DATA-001, OQ-AUD-001/002, OQ-OPS-002 — retention/anonymization, audit protection/review, backup/recovery targets.

No requirement or open question was closed by this phase.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.