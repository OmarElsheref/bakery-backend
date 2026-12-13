# Identity Security Events

> **Status: Proposed.** Identity-specific security evidence is separate from the future central Audit domain and current operational Pino logs. Event taxonomy, reviewer access, and retention remain open.

## Entity: SecurityEvent → security_events

**Purpose / owner:** Append-only record of selected authentication and authorization security facts owned by Identity and Access. It is the source fact for a future central audit/reporting contract, not a duplicate general AuditLog.

| Database column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Event-row identity. |
| `event_code` | `eventCode` | `varchar(100)` | NOT NULL | Stable backend-defined code, such as identity.login.failed or authorization.role_assignment.revoked. |
| `event_result` | `eventResult` | `text` | NOT NULL | SUCCESS, DENIED, FAILURE, or DETECTED; backend-controlled values. |
| `occurred_at` | `occurredAt` | `timestamptz` | NOT NULL; DB default proposed | Event instant. |
| `actor_user_id` | `actorUserId` | `uuid` | NULL FK → users.id | Human/system principal performing action; absent for unknown unauthenticated attempts. |
| `subject_user_id` | `subjectUserId` | `uuid` | NULL FK → users.id | Account targeted; may be unknown/absent. |
| `session_id` | `sessionId` | `uuid` | NULL FK → user_sessions.id | Relevant session, if known. |
| `branch_id` | `branchId` | `uuid` | NULL; future FK → branches.id | Branch context only for a branch-scoped action. |
| `request_id` | `requestId` | `uuid` | NULL | Current server-generated request correlation ID, not a credential/idempotency key. |
| `safe_metadata` | `safeMetadata` | `jsonb` | NOT NULL DEFAULT empty object | Small allowlisted security facts, never arbitrary request/provider payloads. |

**Keys/actions:** PK id. User FKs use ON DELETE RESTRICT so principals are anonymized/retained rather than silently removing attribution. Session FK uses RESTRICT while evidence refers to it. Future Branch FK uses RESTRICT. No cascade deletion.

**Event classes (examples, not final catalogue):** login success/failure/suspicious; password change/reset; email/phone verification and identifier change; session create/revoke/expire; refresh-token replay; MFA enrollment/failure/revoke/recovery; account suspend/deactivate; employee invitation create/accept/revoke; role/permission grant/revoke/archive; failed self-escalation or cross-branch request. Event codes are stable backend-owned values, not user input.

**Safe metadata examples:** authentication-method code; identifier kind but never value; role/permission code where appropriate; scope type and branch UUID; safe reason code; credential/hash format version. Prohibit passwords/hashes, OTP, raw tokens, TOTP secret, full email/phone, IP/User-Agent, raw request/provider payload, SQL error, stack trace, and arbitrary free-form prose. Database metadata has its own allowlist independent of Pino redaction.

**Constraints/indexes:** Check event_result against its controlled set. Query-driven indexes: subject_user_id with occurred_at descending; actor_user_id with occurred_at descending; event_code with occurred_at descending. Optional partial indexes for non-null session/branch IDs only if measured access paths need them. Do not GIN-index all JSON metadata by default.

**Immutability/access:** Runtime may INSERT and narrowly SELECT; it must not UPDATE/DELETE. A separate restricted retention process handles reviewed deletion/partition lifecycle. Database privileges are stronger than convention alone; triggers may add defense in depth but are not implemented here. Administrative reads require a separate permission.

**Retention/privacy:** No numeric period is approved. OQ-AUD-001 sets immutability, retention, review; OQ-AUD-002 sets sensitive-operation review; OQ-DATA-001 sets deletion/anonymization; OQ-OPS-002 sets recovery. Partitioning/archive should wait for measured volume and retention policy. Do not copy request details from application logs.

**Trace:** FR-AN-002, BR-AUD-001, NFR-SEC-003/004, NFR-LOG-001/002, NFR-DATA-001, OQ-ID-007, OQ-ORG-004, OQ-AUD-001/002, OQ-DATA-001.

## Relationship to the future Audit domain

Identity owns the event fact and authentication semantics. The future Analytics/Audit module may receive a narrow event contract for review/reporting, but Identity does not write directly into an AuditLog table owned by another module. If a central append-only copy is later required, design deduplication, transactional publication, access, and retention explicitly; do not duplicate identical payloads by default.

## Operational logs are different

Pino request logs are operational diagnostics with their own redaction and retention. SecurityEvent rows are structured evidence with explicit access and legal retention. A request ID may link records for investigation without copying sensitive request data into either source.
