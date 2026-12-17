# Campaign lifecycle

Candidate manual states: DRAFT → SCHEDULED → ACTIVE → PAUSED → ACTIVE, then COMPLETED/CANCELLED; ARCHIVED follows a terminal state. Names/transitions are proposals. Effective status is derived from manual state plus starts_at/ends_at; a scheduler may refresh a projection but timestamps and publication facts remain authoritative. Pausing affects future quotes only and cannot remove an offer from a confirmed order.

Publication requires a valid window/timezone, at least one active PromotionVersion association, valid scope and authorized actor. Admin scheduling uses campaign timezone; event comparisons use UTC. Changes to a published schedule/config create an audited successor/version, not retroactive mutation.

Transitions record actor/system, reason, prior/new state, time, operation and safe before/after fingerprint. Candidate RBAC uses marketing.manage plus a distinct publish/approve action; exact grants and separation are unapproved. OQ-MKT-001/004, OQ-ORG-002 and OQ-AUD/DATA decisions remain open.
