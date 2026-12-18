# Audit reviews and alerts

AuditReview records a bounded review window/scope: UUID, reviewer User, scope/action set, time range, query/filter digest, started/completed times, finding summary code, disposition, follow-up reference. It does not copy every AuditEvent. Access follows dedicated reviewer authorization; one review can cover many events.

AuditAlert records a rule-triggered concern: UUID, stable rule code/version, severity, event/resource references, created_at, state, assigned reviewer, disposition/reason and resolved_at. Unique rule/event occurrence prevents repeated alert on event replay. Alerts are investigative signals, not findings or automatic authorization blocks unless a separate approved security rule says so.

Example review candidates include role grants, refund approvals, stock adjustments, file access to private evidence, audit export, and privacy-request completion. No review cadence, severity threshold, named owner, or automatic notification is approved. Keep review notes minimal and avoid sensitive payload duplication.

**Trace:** FR-AN-002 PROPOSED, BR-AUD-001 PROPOSED; OQ-AUD-001/002, OQ-ADM-001, OQ-DATA-001 OPEN.
