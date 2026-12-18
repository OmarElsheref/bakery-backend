# Review moderation

Proposed moderation states: PENDING_MODERATION, PUBLISHED, REJECTED, HIDDEN, WITHDRAWN. ReviewModerationHistory stores UUID, review/version IDs, prior/new state, employee actor, controlled reason code, safe note, occurred_at, and unique idempotent source operation. History is append-only; one transaction changes state, published-version pointer, and audit/outbox intent.

Moderators need a dedicated dynamic permission and resource scope. Author cannot approve their own review/reply if separation is required by policy. Rejection notes visible to customers must use a separately reviewed safe message; internal moderation notes stay private. Negative rating alone is never a rejection reason. Reports may start review but do not automatically suppress content unless approved safety rule requires immediate quarantine.

Editing a published review creates a new version; keep the approved old version public while the new one is pending, unless the customer withdraws it. Hiding/withdrawing removes it from public aggregates immediately. Restore requires an audited state change and approved version. Exact moderation standard, appeals, and review eligibility are unresolved.

**Trace:** FR-ENG-001 DESIGN_DERIVED, BR-AUD-001 PROPOSED; OQ-ENG-001, OQ-AUD-002, OQ-DATA-001 OPEN.
