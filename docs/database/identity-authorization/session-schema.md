# Session and Refresh Token Schema

> **Status: Proposed.** Remember Me behavior, idle/absolute durations, token rotation policy, and privacy retention remain open under OQ-ID-004/007.

## Entity: `UserSession` → `user_sessions`

**Purpose / owner:** One independently revocable authenticated device/browser session. A user may hold multiple sessions. One session groups a single refresh-token family. Raw access tokens are not stored.

| Database column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Internal session key, not a bearer credential. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → `users.id` | Principal that owns the session. |
| `credential_version_at_creation` | `credentialVersionAtCreation` | `integer` | NULL; CHECK > 0 if set | Optional snapshot of the local credential version used to authenticate. |
| `session_status` | `sessionStatus` | `text` | NOT NULL | Candidate ACTIVE, REVOKED, EXPIRED states; check constrained. |
| `remember_me` | `rememberMe` | `boolean` | NOT NULL DEFAULT false | Records the choice; does not itself grant a longer duration. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Session creation instant. |
| `last_activity_at` | `lastActivityAt` | `timestamptz` | NOT NULL | Last server-accepted authenticated activity. Write frequency is a performance/privacy choice. |
| `idle_expires_at` | `idleExpiresAt` | `timestamptz` | NOT NULL | Server-enforced inactivity deadline. |
| `absolute_expires_at` | `absoluteExpiresAt` | `timestamptz` | NOT NULL | Hard lifetime deadline; refresh cannot extend it. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Revocation instant. |
| `revocation_reason_code` | `revocationReasonCode` | `text` | NULL | Allowlisted reason; never free-form secrets/provider errors. |
| `device_label` | `deviceLabel` | `varchar(120)` | NULL | Optional user-controlled label; treat as untrusted text. |
| `client_summary` | `clientSummary` | `varchar(256)` | NULL | Optional minimized client summary, not raw unbounded User-Agent. |
| `last_ip_address` | `lastIpAddress` | `inet` | NULL | Disabled by default; collect only after purpose and retention approval. |

**Keys/actions:** PK id; FK user_id to users.id with ON DELETE RESTRICT. Checks: absolute_expires_at > created_at; idle_expires_at <= absolute_expires_at; last_activity_at >= created_at; revoked sessions have revoked_at. No cascade deletion.

**Indexes:** user_id, session_status, created_at descending for a user's device list; session_status and absolute_expires_at only if a bounded expiration/reconciliation job needs that access path. No unique constraint per user because multiple devices are required.

**Lifecycle:** Create after successful authentication. Accepted activity may move idle expiry only up to the absolute bound. Logout/revocation changes state and revokes all active refresh tokens in the session. Enforce expiration server-side. Account suspension, credential compromise, administrative revocation, and password reset revoke sessions according to the accepted policy.

**Sensitivity/trace:** Session metadata is personal/security data. Do not record raw IP or User-Agent in logs. Any stored network address needs a documented purpose, reduced precision where practical, restricted access, and a short reviewed retention policy. FR-ID-002/006/007, NFR-SEC-001/004, WF-002/003, OQ-ID-004/007, OQ-DATA-001.

## Entity: `RefreshToken` → `refresh_tokens`

**Purpose / owner:** One opaque refresh credential in the session's rotation family. The bearer value exists only at the client and transiently during issue/verification. The database stores a one-way verifier, not the raw token.

| Database column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Token-row ID; not itself accepted as a credential. |
| `session_id` | `sessionId` | `uuid` | NOT NULL FK → `user_sessions.id` | Groups token generations into a family. |
| `parent_token_id` | `parentTokenId` | `uuid` | NULL; self-FK | Previous generation; initial token has no parent. |
| `token_hash` | `tokenHash` | `bytea` | NOT NULL UNIQUE | Digest/HMAC verifier of a high-entropy token. Any HMAC key stays outside the DB with a version/rotation plan. |
| `token_status` | `tokenStatus` | `text` | NOT NULL | Candidate ACTIVE, CONSUMED, REVOKED, EXPIRED states; check constrained. |
| `issued_at` | `issuedAt` | `timestamptz` | NOT NULL; DB default proposed | Issue instant. |
| `expires_at` | `expiresAt` | `timestamptz` | NOT NULL | Token deadline; transaction enforces it does not exceed session absolute expiry. |
| `consumed_at` | `consumedAt` | `timestamptz` | NULL | Successful rotation use. |
| `revoked_at` | `revokedAt` | `timestamptz` | NULL | Explicit token/session/security revocation. |
| `reuse_detected_at` | `reuseDetectedAt` | `timestamptz` | NULL | Attempt to use a consumed token; no submitted secret is retained. |

**Keys/actions:** PK id; session FK uses ON DELETE RESTRICT. Prefer a composite self-FK (session_id, parent_token_id) to (session_id, id) so a parent from another session cannot enter the chain; a unique (session_id, id) key is needed for that reference. One parent may have at most one child. No cascade deletion.

**Constraints/indexes:** Unique token_hash. A custom partial unique index on session_id WHERE token_status = 'ACTIVE' permits at most one current token per session. Prisma may not represent this partial uniqueness directly. Check expires_at > issued_at, parent differs from the row's own ID, and status timestamps agree. Add session_id, issued_at for family inspection; token-hash lookup is already covered by uniqueness.

**Atomic rotation:** In one transaction, lock the session and presented token, validate its verifier/status/expiry and current user/session state, mark the old token CONSUMED, insert its successor, and update session activity. The successor expiry is capped by absolute session expiry. If a consumed token is reused, record the event, revoke the session/family, and append a safe SecurityEvent. Clients should serialize refresh calls (single-flight) across tabs. Strict reuse detection means a genuinely concurrent loser may revoke the session; a grace period or replay-safe response can weaken detection or require storing a protected successor response. OQ-ID-007 must settle this before implementation.

**Durations proposed in the phase brief, not approved:** access token 15 minutes; refresh token 7 days; Remember Me absolute session lifetime 30 days. OQ-ID-004/007 remain open. Idle timeout, all token/session durations, and any grace handling are TBD. Refresh never extends the absolute deadline.

**Sensitivity/trace:** Authentication bearer verifier and chain metadata. Raw refresh values never enter SQL, logs, events, or backups. FR-ID-006/007, NFR-SEC-002, WF-002, OQ-ID-004/007/009, OQ-AUD-001.

## References

- [OWASP Session Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [Phase 4.1 transaction and concurrency conventions](../transaction-and-concurrency.md)
