# Email/Phone Verification and Password Recovery

> **Status: Proposed.** This design stores verifiers and state only. Channel, verification gates, exact expiry/cooldown, attempt limits, and retention remain owner decisions.

## Entity: EmailVerificationToken → email_verification_tokens

**Purpose / owner:** Single-use proof for a particular UserIdentifier of kind EMAIL. Its FK binds it to one immutable contact row; changing the address creates a new identifier and invalidates the old proof.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Token-row identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Associated principal. |
| `user_identifier_id` | `userIdentifierId` | `uuid` | NOT NULL FK → user_identifiers.id | Exact email target; application verifies EMAIL kind and matching owner. |
| `token_hash` | `tokenHash` | `bytea` | NOT NULL UNIQUE | One-way digest/HMAC of high-entropy random token; raw token is delivered out-of-band then discarded. |
| `token_status` | `tokenStatus` | `text` | NOT NULL | ACTIVE, CONSUMED, REVOKED, EXPIRED; check constrained. |
| `issued_at` | `issuedAt` | `timestamptz` | NOT NULL; DB default proposed | Issue time; supports resend throttling/audit. |
| `expires_at` | `expiresAt` | `timestamptz` | NOT NULL | Must exceed issue time. |
| `consumed_at` | `consumedAt` | `timestamptz` | NULL | Set once on successful verification. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Address change, replacement, or security revocation time. |

**Keys/actions:** PK id; both user and identifier FKs use ON DELETE RESTRICT. Prefer composite FK (user_id, user_identifier_id) to a matching unique identifier pair so proof and user cannot disagree; if Prisma cannot represent it, retain a custom SQL constraint or verified transaction invariant.

**Constraints/indexes:** Unique token hash. Candidate partial unique user_identifier_id WHERE token_status = ACTIVE allows one live token per target after older tokens are revoked. Index user_id, issued_at descending for cooldown review. Expiry is an explicit state transition, not a partial-index predicate using now(); mark an expired row EXPIRED before issuing a replacement.

**Atomic workflow:** Creation targets a permitted email identifier. Verification locks token and identifier, checks ACTIVE state/deadline/current identifier, consumes once, and updates the identifier's verification state/time. Changing an address retires the old identifier and revokes its tokens. A proof cannot verify a different address because it references a different identifier ID.

**Proposed policy in the brief, not approved:** verified email before ordinary login. OQ-ID-001 asks whether verification blocks sign-in, checkout, recovery, or a subset. Cooldown and delivery limits remain open under OQ-ID-008/009; this table does not replace delivery-layer abuse controls.

**Sensitivity/trace:** High-entropy bearer verifier and PII relationship. Never store raw proof or email in events. FR-ID-001/002/006/007, WF-001, OQ-ID-001/005/008/009, OQ-DATA-001.

## Entity: PhoneVerificationChallenge → phone_verification_challenges

**Purpose / owner:** Time-bounded OTP challenge for one exact PHONE identifier and purpose. Never persist plaintext numeric code. Since OTPs have low entropy, a plain fast hash is vulnerable to offline guessing; store a keyed HMAC verifier with the key outside the database or another reviewed equivalent.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Challenge identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Associated principal. |
| `user_identifier_id` | `userIdentifierId` | `uuid` | NOT NULL FK → user_identifiers.id | Exact phone target; application checks kind/owner. |
| `purpose_code` | `purposeCode` | `text` | NOT NULL | Backend-controlled purpose (account verification, phone login, checkout, etc.) only after approved purpose catalogue. |
| `otp_verifier` | `otpVerifier` | `bytea` | NOT NULL | HMAC/digest verifier, never plaintext OTP. |
| `verifier_key_version` | `verifierKeyVersion` | `text` | NOT NULL for HMAC option | External key version used to verify and rotate the HMAC key. |
| `challenge_status` | `challengeStatus` | `text` | NOT NULL | ACTIVE, CONSUMED, REVOKED, EXPIRED, LOCKED; check constrained. |
| `attempt_count` | `attemptCount` | `smallint` | NOT NULL DEFAULT 0; CHECK ≥ 0 | Failed attempts. |
| `max_attempts` | `maxAttempts` | `smallint` | NOT NULL; CHECK > 0 | Per-challenge policy snapshot; numeric limit TBD. |
| `issued_at` | `issuedAt` | `timestamptz` | NOT NULL; DB default proposed | Issue instant. |
| `expires_at` | `expiresAt` | `timestamptz` | NOT NULL | Short, configured expiry; must exceed issue time. |
| `consumed_at` | `consumedAt` | `timestamptz` | NULL | Successful one-time use. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Superseded or explicitly invalidated. |

**Keys/actions:** PK id; user and identifier FKs use ON DELETE RESTRICT. Verify that the identifier is a phone and belongs to this user in the transaction. No SMS provider/delivery table is added.

**Constraints/indexes:** Check attempt_count <= max_attempts, expires_at > issued_at, and state/timestamp consistency. Candidate partial unique (user_identifier_id, purpose_code) WHERE challenge_status = ACTIVE. Expired ACTIVE rows must be transitioned before a replacement. Index user_id, issued_at descending for rate-limit/security review and user_identifier_id, purpose_code, challenge_status for current challenge lookup.

**Atomic workflow:** Lock challenge; reject expired/locked/consumed; compare verifier in memory using constant-time comparison; atomically increment failed attempts or consume and set identifier verification on success. At the cap, transition to LOCKED. Resend creates a new verifier and invalidates the prior challenge. Abuse limits remain server-side and should not reveal account existence.

**Proposed policy in the brief, not approved:** phone verification before first checkout. OQ-ID-002 leaves verification and shared-number/login uniqueness open. No SMS vendor is selected. OQ-ID-008/009 cover resend/abuse.

**Sensitivity/trace:** Phone PII by relation, OTP verifier, and key version. Exclude OTP, verifier, full phone, and provider payload from logs. FR-ID-001/002/006/007, OQ-ID-002/008/009, OQ-DATA-001.

## Entity: PasswordResetToken → password_reset_tokens

**Purpose / owner:** Single-use email recovery proof for a user and exact current email identifier. Separate from verification and session tokens because a successful reset changes credentials and revokes existing authentication.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Reset-row identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Account whose local credential may change. |
| `email_identifier_id` | `emailIdentifierId` | `uuid` | NOT NULL FK → user_identifiers.id | Exact eligible email target. |
| `token_hash` | `tokenHash` | `bytea` | NOT NULL UNIQUE | One-way verifier for a high-entropy random token. |
| `token_status` | `tokenStatus` | `text` | NOT NULL | ACTIVE, CONSUMED, REVOKED, EXPIRED; check constrained. |
| `issued_at` | `issuedAt` | `timestamptz` | NOT NULL; DB default proposed | Request/issue instant. |
| `expires_at` | `expiresAt` | `timestamptz` | NOT NULL | Must exceed issue time. |
| `consumed_at` | `consumedAt` | `timestamptz` | NULL | Set in same transaction as credential update. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Replacement, credential event, or account security revocation. |

**Keys/actions:** PK id; FKs to user and email identifier use ON DELETE RESTRICT. A composite FK or transaction invariant ensures the referenced identifier belongs to this user and has kind EMAIL.

**Constraints/indexes:** Unique token hash; candidate partial unique user_id WHERE token_status = ACTIVE permits one live reset proof per account. Revoke existing active rows before issuing a replacement and transition expired rows before reuse. Index user_id, issued_at descending for cooldown/abuse review.

**Atomic workflow and privacy:** Public recovery returns the same acknowledgement for present/absent accounts and avoids timing differences. Apply request limits using the abuse-control layer; do not create a long-lived plaintext attempt log. Successful consumption locks the token, updates the credential, increments credential version, revokes active sessions and refresh tokens, and appends a safe event in one transaction. Email changes revoke the old target's proof.

**Proposed values in the brief, not approved:** reset-token lifetime 30 minutes; resend cooldown 60 seconds. OQ-ID-003/008 must approve or replace them. Account-enumeration protection is consistent with OQ-ID-009, but exact limits and support escalation remain TBD.

**Sensitivity/trace:** High-entropy authentication bearer verifier. Never persist/log the raw reset token or password. FR-ID-003/007, WF-002, NFR-SEC-002, NFR-IDEMP-001, OQ-ID-003/007/008/009, OQ-DATA-001.

## Alternatives and references

A generic polymorphic token table would save tables but has no ordinary FK to multiple target types and mixes distinct lifecycles. Separate tables are preferred for explicit ownership and purpose-specific constraints. Revisit only if a later design preserves those guarantees.

- [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- [OWASP Email Validation and Verification Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html)
- [OWASP Multifactor Authentication Cheat Sheet — OTP handling](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
