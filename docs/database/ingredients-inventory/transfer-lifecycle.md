# Transfer Lifecycle and Conservation

> **Status: Proposed state machine; route and discrepancy policy remain open.**

| Transition | Preconditions | Stock effect |
| --- | --- | --- |
| DRAFT → PENDING_APPROVAL | Valid distinct locations and lines | None |
| PENDING_APPROVAL → APPROVED | Authorized approver | None |
| PENDING_APPROVAL → REJECTED | Reasoned decision | None |
| APPROVED → IN_TRANSIT | Lock/reserve eligible stock; dispatch posted | Source −q, transit +q |
| IN_TRANSIT → PARTIALLY_RECEIVED | Some quantity handled | Transit −handled; destination +accepted; pending stays transit |
| IN_TRANSIT/PARTIALLY_RECEIVED → RECEIVED | Every dispatched quantity dispositioned | Transit zero for transfer |
| RECEIVED → CLOSED | Discrepancy and cost reconciliation complete | None |
| DRAFT/PENDING/APPROVED → CANCELLED | No dispatch; permitted actor | Release reservation only |

Statuses summarize append-only events. Multiple partial dispatches/receipts are allowed. Loss/damage is not recognized until authorized disposition. Return-to-source creates a new custody posting.

For each item/lot, source decrease equals transit increase at dispatch. Later transit decrease equals accepted destination increase plus approved physical loss/damage/disposal. Pending amount stays in transit. Source + transit + destination + approved disposition conserves quantity.

Every dispatch/receipt uses unique idempotency key. Lock balance grains in stable sorted order, then transfer/line. Update event, movement and balances atomically; retries return original result. Trace: BR-INV-007; WF-013; NFR-CONC-001/TX-001/IDEMP-001; OQ-ORG-003, OQ-INV-003/004/006.
