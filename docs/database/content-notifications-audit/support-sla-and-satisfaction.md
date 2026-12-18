# Support SLA and satisfaction extensions

SupportSlaPolicy is a proposed extension, not a committed service promise. If approved, it stores versioned category/priority/branch scope, first-response and resolution targets, calendar type, applicable IANA timezone/working-hours reference, effective interval, and policy version. Never assume continuous elapsed hours when branch business-hours policy is intended. At ticket creation, snapshot the policy version and computed due instants; later policy edits do not move an existing deadline. Pause/resume reasons and clock math need a separate approved definition.

SupportSatisfactionSurvey is also a proposed extension: UUID, ticket/customer, invite/due timestamps, response rating (bounded integer), optional short comment, consent/purpose metadata if needed, submitted_at, expiry. Unique one response per ticket/customer/round. Survey answers are voluntary and do not automatically alter ticket status or staff permission.

No numeric SLA, 24-hour support promise, survey channel, retention, or scoring threshold is approved. Existing support requirements only justify controlled support records/history; advanced SLA automation is future scope. Do not turn an internal measurement into an external promise before owner approval.

**Trace:** FR-ENG-003 PROPOSED; OQ-ENG-002, OQ-OPS-001/002, OQ-DATA-001 OPEN.
