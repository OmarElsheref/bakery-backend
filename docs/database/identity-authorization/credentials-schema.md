# Password Credentials Schema

> **Status: Foundation credential direction approved in Phase 5.6.1; authentication implementation remains deferred.** The owner approved optional one-to-one `UserCredential`, Argon2id, password length 12–128, verifier-only storage, version tracking, and change-time tracking. Exact character-count semantics, Argon2id cost tuning, rehash and invalidation policy remain open. See the [final specification](../final-review/foundation-schema-final-specification.md).

## Entity: `UserCredential` → `user_credentials`

**Purpose / owner:** Optional one-to-one local password credential owned by Identity and Access. Keeping this row separate isolates high-impact authentication material and permits a principal to exist before it has a local password. The trade-off is one extra join and a transaction boundary for credential changes; both are acceptable for this sensitive record.

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Credential record ID. |
| `user_id` | `userId` | `uuid` | NOT NULL UNIQUE FK → `users.id` | Enforces at most one local password credential per principal. |
| `password_hash` | `passwordHash` | `text` | NOT NULL | Self-describing Argon2id verifier including salt and cost parameters as encoded by the reviewed implementation. Never return or log. |
| `hash_format_version` | `hashFormatVersion` | `smallint` | NOT NULL DEFAULT 1; CHECK > 0 | Application-controlled interpretation/upgrade marker; not a substitute for the encoded algorithm identifier. |
| `credential_version` | `credentialVersion` | `integer` | NOT NULL DEFAULT 1; CHECK > 0 | Incremented on credential reset/change/revocation if used to invalidate authenticated state. Sessions may snapshot it; implementation must define enforcement. |
| `password_changed_at` | `passwordChangedAt` | `timestamptz` | NOT NULL on credential creation | Latest successful set/change event. |
| `created_at` | `createdAt` | `timestamptz(3)` | NOT NULL; DB default | Record creation instant. |
| `updated_at` | `updatedAt` | `timestamptz(3)` | NOT NULL; DB default and trigger | Hash/format update instant; no concurrent Prisma `@updatedAt`. |

**Keys/actions:** PK `id`; unique `user_id`; FK `user_id → users.id ON DELETE RESTRICT`. Hard-delete only through controlled user-data lifecycle after sessions/tokens are revoked and retention obligations are reviewed; normal account closure changes status and revokes sessions.

**Constraints/indexes:** `hash_format_version > 0`, `credential_version > 0`; lookup by unique `user_id`. Do not index the hash. No password hash uniqueness constraint: users may choose the same password and this is not identity uniqueness.

**Password policy proposal:** Argon2id is the preferred password-hashing algorithm. The phase brief proposes a minimum of 12 and maximum of 128 characters; OQ-ID-006 keeps exact policy, normalization, compromised-password checks, throttling, and MFA requirements unresolved. The application must define “character” consistently and avoid silent truncation. Hash cost parameters should be benchmarked on target hardware and stored with the verifier so successful authentication can trigger a gradual rehash when policy changes. A pepper, if selected, must live outside the database in managed secret storage and have a rotation plan.

Never store plaintext passwords, password confirmation, password hints, reset links, or recoverable encrypted passwords. Password confirmation is only transient request validation. Never expose `password_hash` in API serialization, diagnostics, or generic entity DTOs.

**Lifecycle:** Set/change computes the new hash before the short transaction; then lock the credential row, replace the verifier, increment `credential_version`, set `password_changed_at`, revoke sessions/tokens under policy, and append a safe security event atomically. On password reset, invalidating all existing sessions is the phase's proposal, still requiring owner review. No periodic password rotation is defined.

**Sensitivity/trace:** Critical authentication secret. Restrict runtime SELECT to credential-verification paths; use protected backups. FR-ID-001..003/006/007, NFR-SEC-002, WF-001/WF-002, OQ-ID-003/006/007/009.

## Alternative considered

Placing `password_hash` directly on `users` avoids a join and may be adequate for a password-only product. The separate one-to-one row is proposed because credentials are more sensitive, are updated/revoked on a different lifecycle, and may later support more than one authentication mechanism without changing profile ownership. If implementation confirms a single credential never needs separate access or retention, the owner may collapse the tables before migration.

## References

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [Open identity decisions](open-decisions.md)
