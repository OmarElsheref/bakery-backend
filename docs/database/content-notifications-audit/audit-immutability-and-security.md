# Audit immutability, access, and redaction

AuditEvent is append-only at the domain/API/database-role boundary. Application actors receive INSERT and narrowly scoped SELECT, not UPDATE/DELETE. A correction is a new event referencing the prior event and reason. Database triggers or separate writer roles may be evaluated after PostgreSQL/Prisma versions are pinned; application convention alone is not a complete tamper-resistance guarantee.

Audit access is least privilege, separately permissioned, branch-scoped where event data permits, and monitored. Export is controlled, purpose-bound, and may itself create an audit event. Redaction is a new event plus a governed projection/export filter; do not rewrite immutable source evidence unless law requires erasure, in which case document a legal exception and preserve non-identifying integrity evidence only if approved.

Before/after snapshots should use field allow-lists, not generic whole-record serialization. Exclude secrets and minimize personal data. Audit hash chains/external archives are optional future design; no cryptographic immutability/compliance claim is made. Retention and immutable-vs-erasure conflict remain owner/legal questions.

**Trace:** BR-AUD-001 PROPOSED, NFR-LOG-002 PROPOSED; OQ-AUD-001/002, OQ-DATA-001 OPEN.
