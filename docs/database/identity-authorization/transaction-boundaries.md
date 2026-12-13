# Identity and Authorization Transaction Boundaries

> **Status: Proposed transaction design; not implemented.** Isolation/locking is selected per invariant. External email/SMS/provider calls are never held inside a database transaction.

## General rules

- One transaction covers the durable DB changes required for one Identity use case. It is short, owned by the Identity application use case, and uses explicit row locks/conditional updates for single-use state.
- Application checks give safe bilingual feedback; FKs, unique indexes, checks, and compare-and-set writes close concurrency races.
- Use RESTRICT for durable history. State changes are committed with the corresponding identity security event where policy requires it.
- Keep a stable lock order: role authorization row, then target user/assignment/session/token rows ordered by ID. This reduces deadlocks.
- Retry only known serialization/deadlock conflicts and only when the whole operation is safe to rerun. Never include a repeated remote provider call in a DB retry.
- DB isolation must be tested using independent PostgreSQL connections later; an in-process mutex is insufficient with multiple API instances.

## Use-case boundaries

| Use case | One proposed DB transaction | Race protection / non-DB work |
| --- | --- | --- |
| Account registration | Insert User, UserIdentifier row(s), optional UserCredential, required UserConsent events, and email verification token. A unique canonical login identifier resolves concurrent duplicate registration. | Validate and hash password before transaction. Send email after commit. Reliable delivery retry/outbox is a future integration decision; do not hold transaction open while calling email. CustomerProfile creation follows the separate [Phase 4.3 contract](../customers-employees-branches/README.md) and is not an Identity-owned row. |
| Email verification | Lock token and target identifier; verify status/deadline/value row still current; consume token and mark exact identifier verified. | Conditional single-use update and partial unique active token index prevent replay/double verification. If unique collision occurs, no identifier changes commit. |
| Phone verification | Lock challenge and identifier; validate purpose/state/deadline; increment attempt or atomically consume and set verified state. | Compute/compare HMAC verifier in application memory using constant-time compare. Serialize attempts on the challenge row. Do not call SMS inside transaction. |
| Password reset | Lock active reset token, target user and credential; consume token; update hash/change time/version; revoke all active user sessions and refresh-token rows; append security event. | Compute Argon2id hash before entering transaction. Token conditional update guarantees one success; unique/row locks prevent two concurrent resets from both committing. Public result is identical for absent/invalid account. |
| Refresh-token rotation | Lock UserSession then RefreshToken in consistent order; check user/account/session expiry and token hash/status; consume old token, insert successor, update activity/idle deadline. | Partial unique active token per session guarantees one current generation. Reuse of a consumed token applies family/session revocation policy and records event. Client should single-flight requests; a legitimate concurrent loser can still look like replay. |
| MFA recovery-code consume | Lock or conditional-update one code where used_at/revoked_at are NULL; record consumption and security event; perform session step-up/revocation only as policy requires. | Exactly one concurrent consumer succeeds. Regeneration revokes the old set and inserts the new set atomically. |
| Employee invitation acceptance | Lock invitation; verify token, expiry, PENDING state, verified email equality, role/branch scope, active roles, and current inviter/approval eligibility; create/match User, record acceptance, and insert UserRoleAssignment rows. | Unique canonical email, invitation token, and assignment indexes prevent competing identities/grants. Do not merge an unverified identity. Organization EmployeeProfile onboarding follows the separate [Phase 4.3 contract](../customers-employees-branches/README.md) and must not make Identity own employment facts. |
| User role assignment | Lock Role, target User, relevant prior active assignment and Branch row; check grant authority, no self-grant, scope_policy, protected-role/approval policy; add history row and bump authorization_version. | Partial unique indexes separate BUSINESS and BRANCH cases. A duplicate active assignment fails safely. Cross-row authorization remains application-level. |
| Role-permission change | Lock Role and affected Permission; validate actor's grant authority and approval; insert/revoke RolePermission history; bump authorization_version for all active assigned users; append event. | The fan-out may be large. Measure and choose a strongly consistent bulk version/cache invalidation strategy before implementation. Deprecated Permission definitions deny new effective grants. |
| Session revocation | Lock session and active token family rows; set session revoked and mark all active refresh tokens revoked; append event. | This same transaction backs current-device logout, all-device logout, admin revocation, account suspension, and password-reset invalidation as policy specifies. |
| Legal acceptance/withdrawal | Append one UserConsent decision referencing the exact displayed LegalDocumentVersion in the same transaction as any account creation/required acceptance gate. | Use an idempotency key at the use-case boundary if request replay must not add duplicate evidence. Never update the earlier acceptance to represent withdrawal. |

## Refresh replay and concurrent legitimate requests

Proposed strict rotation has one winner per token. A second request that presents an already-consumed token is a reuse signal and may revoke the token family/session. That can also occur when two legitimate tabs refresh simultaneously. The safest client pattern is one shared refresh operation at a time. Alternative grace periods or returning a previously issued successor require more state and weaken or complicate replay detection. OQ-ID-007 must approve the exact behavior; this phase does not silently resolve it.

## Preventing loss of the last Super Admin

The last-admin rule requires a cross-row guard, not a row check. All assignment revokes, role archive/permission changes that remove eligibility, and user suspension/deactivation acquire the protected Super Admin Role row lock first. Within that transaction, update state tentatively, count eligible active business-wide assignments joined to active users, reject if zero would remain, and commit with the audit event. Initial bootstrap is a controlled future operation, not seed data in this phase.

## Transaction isolation and failures

Candidate baseline is short READ COMMITTED transactions plus explicit row locks/conditional writes for single-use or contested records. Use stronger isolation only where a predicate invariant requires it and be prepared for serialization retries. Map unique conflict, expired token, replay, and authorization denial to distinct internal outcomes but safe public messages. Do not echo existence of a user, email, phone, role privilege, or reset token.

## Out-of-transaction side effects and open questions

Email verification, password reset, invitation, and OTP delivery happen after DB commit. Provider delivery can fail after token persistence; retry/idempotency/outbox ownership and delivery retention are not selected here. Do not add an identity-owned generic outbox without a cross-domain design. RPO/RTO and restore implications remain OQ-OPS-002.

## Future acceptance tests

Later database integration/concurrency tests must use independent connections and prove: exactly one token/challenge/code/assignment winner; replay revokes according to policy; session reset/revocation commits without partial token state; concurrent registration cannot claim the same canonical login identifier; last Super Admin cannot be removed by racing operations; invitation acceptance creates no duplicate identity/grants; permission changes invalidate stale authorization versions; and rollback leaves no partial evidence.
