# Multi-Factor Authentication Schema

> **Status: Proposed.** TOTP is a candidate first method. Optional customer MFA and mandatory administrator/privileged employee MFA are proposals, not approved policy (OQ-ID-006).

## Entity: MfaMethod → mfa_methods

**Purpose / owner:** A factor registered by a principal. Initial scope designs TOTP. Other factor types (such as passkeys) need a separate reviewed representation rather than forcing their credentials into TOTP-specific columns.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Factor row identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Factor owner. |
| `method_type` | `methodType` | `text` | NOT NULL | Initial closed candidate: TOTP; check constrained until types expand. |
| `method_status` | `methodStatus` | `text` | NOT NULL | PENDING_ENROLLMENT, ACTIVE, REVOKED; check constrained. |
| `label` | `label` | `varchar(120)` | NULL | User-visible device label, not a secret. |
| `totp_secret_ciphertext` | `totpSecretCiphertext` | `bytea` | Required for an activated TOTP method | Envelope-encrypted TOTP seed; never plaintext. |
| `encryption_key_version` | `encryptionKeyVersion` | `text` | Required when encrypted seed exists | KMS/HSM key reference/version only, not key material. |
| `enrolled_at` | `enrolledAt` | `timestamptz` | NOT NULL; DB default proposed | Start of enrollment. |
| `activated_at` | `activatedAt` | `timestamptz` | NULL until verified | Enrollment verification instant. |
| `last_accepted_time_step` | `lastAcceptedTimeStep` | `bigint` | NULL until first valid code | Last accepted TOTP counter/time-step for replay rejection, atomically advanced. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation instant. |

**Keys/actions:** PK id; FK user_id → users.id ON DELETE RESTRICT. No cascades. Enrollment uses PENDING state; only successful proof makes it ACTIVE. Revocation retains a minimal record/event through approved retention.

**Constraints/indexes:** State/timestamp consistency; encrypted secret and key version must both exist for an ACTIVE TOTP method; a revoked method has revoked_at. Index (user_id, method_status) for authentication/enrollment and account-security screens. No global unique method per user, to permit multiple independently enrolled authenticators. A per-label unique rule is not required.

**TOTP replay/concurrency:** Decrypt only in memory for verification. Lock the method or use a conditional update so a time-step is accepted at most once; reject a step not greater than last_accepted_time_step. Attempt limits and clock-drift window are security parameters, not DB defaults. A factor change/replacement needs recent reauthentication or existing-factor proof, notification, and an audited recovery path.

**Key handling:** Encrypt seeds with envelope encryption and a managed KMS/HSM-backed key. Bind ciphertext to user_id/method id as authenticated context where supported. Keep key bytes, OTPs, provisioning URIs, and QR payloads out of database logs and security events. Rotation must decrypt/re-encrypt with key version changes and a rollback/recovery plan. Database encryption at rest alone does not protect a TOTP seed from a database reader who can access ciphertext plus the decryption key.

**Sensitivity/trace:** Critical authentication secret. OQ-ID-006/007, OQ-AUD-001, NFR-SEC-002/003/005.

## Entity: MfaRecoveryCode → mfa_recovery_codes

**Purpose / owner:** One single-use recovery verifier generated as part of an MFA recovery set. Display the plaintext code once and never persist it. Prefer a high-entropy random code; if the chosen code has lower entropy, use a reviewed slow verifier or keyed protection rather than a fast unkeyed hash.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Recovery-code row identity. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Principal that owns this code. |
| `recovery_set_id` | `recoverySetId` | `uuid` | NOT NULL | Groups codes generated together; not a separate table unless set metadata becomes necessary. |
| `code_verifier` | `codeVerifier` | `bytea` | NOT NULL UNIQUE | One-way verifier/HMAC of the one-time code, not the raw code. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Generation time. |
| `used_at` | `usedAt` | `timestamptz` | NULL | Atomic one-time consumption. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Old set invalidation/regeneration. |

**Keys/actions:** PK id; FK to users with ON DELETE RESTRICT. Unique code_verifier prevents accidental duplicate generated verifiers. Index (user_id, recovery_set_id, used_at) for remaining-code review and conditional consumption.

**Lifecycle/transaction:** To regenerate, lock the user/factor recovery state, revoke every unused code from the old set, insert new code verifiers with a fresh recovery_set_id, and emit a security event in one transaction. To redeem, perform a conditional update where used_at and revoked_at are NULL; exactly one concurrent request may succeed. Do not return whether another code exists. MFA reset without a recovery code requires a separately reviewed high-assurance support/identity process; do not let an active session alone replace MFA.

**Sensitivity/trace:** Authentication recovery material. Codes are shown once; raw values are not stored, logged, emailed in event metadata, or returned again. OQ-ID-006/007, OQ-AUD-001/002, NFR-SEC-002.

## Policy and alternatives

The phase brief proposes TOTP first, optional MFA for customers, and mandatory MFA for administrators/privileged staff. OQ-ID-006 leaves factor requirements and account security policy open. TOTP seeds must be reversibly encrypted, while one-time recovery codes are one-way verifiers; these are intentionally different storage strategies. Do not store ordinary OTP values in this model.

## References

- [OWASP Multifactor Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
- [RFC 6238: TOTP](https://www.rfc-editor.org/rfc/rfc6238)
