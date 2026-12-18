# Proposed Database Security Standards

> **Status: PROPOSED — owner/security/legal review required.** These practices do not mean database access, authentication, or business authorization is implemented.

## Access control and deployment roles

Use least privilege with separate credentials/roles by purpose where the deployment supports it:

- **Migration role:** may change schema during controlled release; not used by request-serving processes.
- **Application runtime role:** only required DML and sequence/function permissions; no schema ownership or arbitrary DDL.
- **Read-only reporting role:** read-only access to specifically approved views/tables; sensitive fields excluded or masked where possible.
- **Operator/break-glass role:** tightly controlled, time-bound administrative access with audit and review.

Do not share credentials across environments or commit secrets. Revoke and rotate compromised credentials promptly. Restrict network access to database endpoints to expected application and operational networks. Require TLS in deployment and validate certificates; use managed secret storage rather than literals or example environment files.

## Credentials, sessions, and tokens

Never persist plaintext passwords. Store a purpose-designed password hash (Argon2id is a candidate subject to library/security review) with algorithm parameters that can be upgraded. Password policy, MFA, lockout, and exact parameters remain separate security decisions.

For session, refresh, recovery, verification, and reset credentials, prefer high-entropy opaque tokens and persist a cryptographic hash or keyed verifier rather than a replayable raw secret. Store only fields needed to enforce expiry, revocation, rotation, and reuse detection. Exact lifetimes and account behavior remain open under OQ-ID-001..009. Encrypting a database column does not make it safe to log or return.

## Personal and sensitive data

Collect and retain only personal data needed for a defined feature. Limit database roles and API projections; avoid selecting or serializing secret fields by default. Encrypt backups and disks through the platform. Field-level encryption may be appropriate for specific threat models but complicates equality search, key rotation, and recovery; approve the requirement and key design first.

Normalize sensitive identifiers using an explicit, tested policy before uniqueness checks. Store only necessary contact/address/preferences data, and define access, export, correction, anonymization, and deletion handling with OQ-DATA-001 and applicable legal review.

## Payment data

Store provider transaction IDs, status, amount, currency, timestamps, and reconciliation references only as needed. Do not store card primary account number, CVV/CVC, PIN, magnetic stripe/track data, or raw card credentials. Use a provider-hosted/tokenized collection flow and verify the applicable payment security requirements before implementation. Provider tokens remain sensitive and should be access-controlled and redacted.

## Audit data and operational logs

Business audit records and request/application logs serve different purposes and require separate access and retention. Audit facts should be append-oriented and include actor/system identity, action, target, reason/context, timestamp, and correlation reference as approved. The ordinary application role should not update/delete audit history; retention/purge privileges should be controlled and reviewed. OQ-AUD-001/002 determine immutability, review, and retention.

The current backend logger explicitly treats credentials and payment data as sensitive, but database records must follow the same rule. Never copy request bodies, passwords, tokens, connection strings, card fields, raw webhook payloads, or secrets into audit metadata. Allowlist recorded fields and sanitize values; do not rely on a blacklist to find every secret.

## SQL and ORM safety

Use parameterized queries through the selected database client. Raw SQL may be necessary for advanced PostgreSQL indexes or constraints; review it for parameterization, least privilege, and migration safety. Do not build SQL from untrusted identifiers/values. Prisma is not authorization: enforce actor ownership and branch permissions in application use cases, and add row-level security only if deliberately designed, tested, and aligned with the single-business model.

## Backups, migrations, and incident readiness

Encrypt backups, limit restore/download privileges, and protect encryption keys separately. Production data should not be copied to development/test without approved minimization or anonymization. Migrations should avoid embedding production secrets or customer data and should use a controlled role. Record access and schema changes in the deployment/audit process. Define breach response, credential revocation, restore, and data-notification responsibilities before launch.

## References

- [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP Cryptographic Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html)
- [OWASP SQL Injection Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html)
- [PCI Security Standards Council: PCI DSS](https://www.pcisecuritystandards.org/standards/pci-dss/)
- [Open business questions](../business/open-questions.md)

### Phase 4.11 forward reference

Phase 4.11 proposes private File access through typed owner associations, quarantine/scan states, restricted AuditEvent evidence, and least-privilege access to internal support notes, rendered notifications, device tokens, audit exports, and privacy exports. It adds no storage provider, malware scanner, audit persistence, or security service. OQ-CUSTOM-004, OQ-DATA-001, OQ-AUD-001/002, and OQ-ENG-002 remain open.
