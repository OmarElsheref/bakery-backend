# Open Decisions and Database Design Blockers

> **All decisions below remain OPEN — OWNER DECISION REQUIRED** in the canonical business register. The proposed schema makes the relationships reviewable; it does not answer the policies.

**Phase 5.6.1 reconciliation:** The owner has approved the bounded foundation decisions FS-001–FS-013. The older “not approved” proposal list below applies only to items explicitly unresolved in the [remaining-decision register](../final-review/foundation-schema-remaining-decisions.md); it does not reopen verification-before-normal-login, Argon2id/12–128 verifier direction, dynamic RBAC shape or assignment scope. This does not close other OQ-ID items or approve sessions, recovery-token tables, MFA, consent, invitation, audit or complete authentication behavior.

## Identity and privacy decisions

| ID | Owner decision still required | Effect on this proposed design |
| --- | --- | --- |
| OQ-ID-001 — Email verification | Required before ordinary login, checkout, account recovery, protected account changes, or another selected subset? | Determines whether PENDING users/identifiers can authenticate, when email tokens are issued, and which operations require verified email. |
| OQ-ID-002 — Phone verification | Is phone verification required? Can a phone belong to multiple accounts? Is it a login identifier or contact-only? | Determines phone challenge purposes and login-enabled uniqueness. The proposed partial unique constraint reserves only login-enabled values; shared contact-only values remain possible. |
| OQ-ID-003 — Recovery token expiration | How long is reset proof valid and must it be single-use? | Phase brief suggests 30 minutes and one-time consumption; neither numeric lifetime nor single-use rule is approved. |
| OQ-ID-004 — Remember Me/session duration | What does Remember Me change? What idle/absolute expiry/revocation rules apply? | Session table separates idle and absolute expiry; 30-day Remember Me absolute maximum is only a proposal. |
| OQ-ID-005 — Terms/Privacy versioning | Which version, language, evidence, and reacceptance policy apply? | Consent events point to exact legal document versions; contractual acceptance vs optional consent, withdrawal, and required reacceptance need legal/product review. |
| OQ-ID-006 — Password/account security | Password bounds/composition, breached-password checks, lockout/rate limits, MFA required users and factor rules? | Argon2id and 12–128-character limits are proposals. Customer-optional and staff/admin-required MFA are proposals. |
| OQ-ID-007 — Session revocation/token rotation | Rotate on every use? Which changes revoke one/all sessions? How is replay handled? | Strict single-use rotation is a candidate. Concurrent legitimate refreshes may resemble replay; strict revoke vs grace/retry is unresolved. |
| OQ-ID-008 — Resend cooldown | Cooldown/rate thresholds for recovery/verification resend? | Suggested 60-second password-reset resend cooldown is not approved. Delivery attempts may need future rate-limit/outbox support. |
| OQ-ID-009 — Recovery abuse/enumeration | Public response, throttling, alerts, support, and suspicious-attempt response? | Design proposes uniform public acknowledgment and safe security events; thresholds/escalation/notifications remain open. |

## Organization and authorization decisions

| ID | Owner decision still required | Effect |
| --- | --- | --- |
| OQ-ORG-003 — Employee branch assignments/approvals | May staff work across branches? Which actions require a second approver? | Determines allowed role scopes, who may assign them, and assignment approval/separation-of-duties columns/policy. |
| OQ-ORG-004 — Role/permission administration | Fixed or dynamic role set, custom role administration, grant/revoke authority, multiple roles, protection, self-escalation, permission refresh? | Dynamic RBAC is proposed. Initial roles/codes are examples. Grant authority is separate from operational permission; exact protected roles and approval rules are unresolved. |
| OQ-ADM-001 — Admin workflows | Which dashboard screens, approval queues, reports, and staff journeys are required? | May add or change grant, invitation, approval, and audit requirements; affected entities must be revisited. |
| OQ-ORG-001 — Branch selection | How do customers select a branch and what is fallback? | This identity schema does not model branch selection or customer branch preference; phase 4.3/checkout design must link branch use cases without tenant semantics. |

## Legal, retention, audit, and operations

| ID | Owner decision still required | Effect |
| --- | --- | --- |
| OQ-DATA-001 — Retention/deletion | Retention periods by data type; rights to access/correct/export/delete; anonymization and legal holds? | Controls user/identifier anonymization, token purge, session/network metadata, consent/security-event retention, and FK deletion policy. |
| OQ-AUD-001 — Audit immutability/retention | Which events are append-only, who reviews them, and for how long? | SecurityEvent access/append-only privileges, retention partitions/purge, and central Audit contract depend on the answer. |
| OQ-AUD-002 — Audit review/approvals | Who reviews high-risk grants/resets and how often? What requires independent approval? | Determines grantor/approver separation, reason requirements, escalation, and event review workflows. |
| OQ-OPS-002 — Backup/disaster recovery | Approved backup encryption, retention, restore process, numeric RPO/RTO? | TOTP/key references, credential data, consent and security history need recovery/classification plans; no recovery numbers are invented. |

## Explicit proposal values that are not approved

| Proposal in Phase 4.2 brief | Current classification | Must be confirmed before behavior/schema policy is frozen |
| --- | --- | --- |
| Argon2id | PROPOSED | Security review chooses implementation and benchmarked memory/time/parallelism parameters. |
| Password length 12–128 | PROPOSED | OQ-ID-006 decides accepted policy and character/byte handling. |
| Access token 15 minutes | PROPOSED | Authentication implementation selects token strategy/lifetime. No access-token table is proposed. |
| Refresh token 7 days | PROPOSED | OQ-ID-004/007 choose expiry, rotation, absolute cap, and replay response. |
| Remember Me absolute session 30 days | PROPOSED | OQ-ID-004 decides semantics and duration. |
| Email verified before ordinary login | PROPOSED | OQ-ID-001 decides which journeys require verification. |
| Phone verified before first checkout | PROPOSED | OQ-ID-002 decides if/when phone verification is required. |
| Reset proof 30 minutes; resend cooldown 60 seconds | PROPOSED | OQ-ID-003/008 select exact values. |
| TOTP first; optional customer MFA, mandatory privileged staff/admin MFA | PROPOSED | OQ-ID-006 decides factor/user coverage and recovery assurance. |
| Candidate role and permission catalogue | PROPOSED | OQ-ORG-004/OQ-ADM-001 approve exact names, scope, grants, and admin workflows. |

## Readiness blockers before implementation

1. Resolve or explicitly bound OQ-ID-001..009 for the authentication journeys being built.
2. Approve role/customization/assignment/approval model and a first permission catalogue under OQ-ORG-003/004/OQ-ADM-001.
3. Obtain legal approval for consent semantics, versions, retention, and withdrawal (OQ-ID-005/OQ-DATA-001).
4. Select the account deletion/anonymization and audit/security retention design (OQ-DATA-001/OQ-AUD-001/002).
5. Pin PostgreSQL and Prisma versions; verify UUID generation, native types, custom partial indexes, checks, and composite FKs against the actual toolchain.
6. Review the proposed CustomerProfile/EmployeeProfile/Branch FK interfaces in [Phase 4.3](../customers-employees-branches/README.md) without introducing tenant IDs; resolve the cited OQs before persistence implementation.
7. Review key management, delivery retry/outbox ownership, monitoring, backup/restore, and security incident procedures before production.

## Next phase boundary

The separate Phase 4.3 design for Customer/Employee/Branch profiles is now available at [customers-employees-branches](../customers-employees-branches/README.md). It remains proposed and does not start persistence integration.
