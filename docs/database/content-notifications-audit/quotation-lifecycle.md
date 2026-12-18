# Quotation lifecycle

Proposed Quotation states: DRAFT, PENDING_APPROVAL, ISSUED, ACCEPTED, DECLINED, EXPIRED, SUPERSEDED, CANCELLED. QuotationStatusHistory is append-only with prior/new state, actor, reason, time, source operation, and version reference. Exact transition graph and who may prepare/approve/issue remain open under OQ-ADM-001 and OQ-CUSTOM-001..003.

Allowed lifecycle principles:

- A draft is staff-only; preview is authorized.
- Issuing pins one immutable QuotationVersion and a validity instant.
- New issue supersedes a prior unaccepted version; accepted terms remain historically visible.
- Customer acceptance applies only to the exact issued, current, unexpired version.
- Decline/cancel/expire do not rewrite a previously accepted version.
- Post-acceptance changes require a new quotation version and new acceptance; if an Order exists, Sales also records its own revision/decision.
- Acceptance does not equal deposit settlement, order confirmation, or production release.

Enforce one current issued version through a serialized status transition or partial unique index; no two concurrent staff issuances can both remain effective. Expiry worker operation is idempotent and stores one history event. Late payment after quote expiry requires Finance reconciliation and an explicit owner decision, not automatic resurrection.

**Trace:** FR-CUSTOM-003 PROPOSED, FR-CUSTOM-004 TBD, BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..003, OQ-OPS-001/002 OPEN.
