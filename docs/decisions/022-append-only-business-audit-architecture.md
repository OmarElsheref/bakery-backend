# ADR 022: Append-only business audit architecture

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** Business audit facts, sensitive access/review, and operational log boundary
- **Supersedes:** None; complements Phase 4.1 security and existing request tracking

## Context

BR-AUD-001 and NFR-LOG-002 propose durable evidence of sensitive actions, separate from operational logs. Which actions, retention, reviewer, immutability, and erasure exceptions remain open under OQ-AUD-001/002 and OQ-DATA-001.

## Proposed decision

1. The action-owning domain writes a minimized AuditEvent with actor, action, target, branch where relevant, outcome, time, reason, and correlation.
2. AuditEvent is append-only for ordinary application actors. Corrections are new linked events; no silent edits/deletes.
3. Use allow-listed before/after fields and exclude secrets, raw payments, credentials, tokens, full messages, file content, and unnecessary PII.
4. Keep Pino/request correlation logs separate by purpose, access, volume, and retention. Request logs do not prove a business decision.
5. AuditReview and AuditAlert record review process/signals without copying the full event stream. Separate permissions gate read, export, review, and alert disposition.
6. File access can use AuditEvent with resource kind FILE; no duplicate FileAccessEvent.
7. Database role/trigger or protected archive may strengthen immutability later; do not claim tamper-proof or regulatory compliance from application code alone.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Use request logs as audit | Operational logs may be sampled/expired and lack business reason. |
| Store complete object snapshots | Over-collects secrets/PII and creates an unsafe parallel data store. |
| Let general admins edit audit rows | Removes accountability and trust in historical evidence. |

## Consequences and gates

Event taxonomy, retention, review cadence/authority, legal erasure exception, and database privilege design need owner/legal/security decisions. No persistence or trigger is implemented.

## Related

- [Audit event fields](../database/content-notifications-audit/business-audit-events.md)
- [Immutability/security](../database/content-notifications-audit/audit-immutability-and-security.md)
- [Logging boundaries](../database/content-notifications-audit/logging-boundaries.md)
