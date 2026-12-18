# Support lifecycle

Proposed support states: OPEN, IN_PROGRESS, WAITING_FOR_CUSTOMER, WAITING_FOR_INTERNAL_TEAM, RESOLVED, CLOSED, REOPENED. SupportStatusHistory is append-only with prior/new state, actor, timestamp, reason, safe note, and source operation. Validate a bounded transition graph and required assignment/category evidence. Update the current state projection and history in one transaction under optimistic concurrency.

Reopen creates a new state history event and may require new assignment/SLA calculation. Customer closure should not erase content. A resolved ticket is distinct from completed order/refund/custom-request state. Merge/duplicate behavior is unresolved; do not silently reparent histories.

Only customer-visible responses leave the system. Internal notes and staff-only workflow status details remain private. Escalation, priority changes, cancellation/refund requests, and order amendments call the owning domain's authorized application workflow and record the returned typed reference, not direct table mutation.

**Trace:** FR-ENG-003 PROPOSED, BR-AUD-001 PROPOSED; OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001 OPEN.
