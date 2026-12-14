# Reservation Lifecycle and Reconciliation

> **Status: Proposed state machine.** Defaults below are proposals; OQ-INV-001/002 remain open.

| Transition | Preconditions and actor | Physical/reserved effect | Protection |
| --- | --- | --- | --- |
| none → PENDING | Order/payment or production owner requests; eligible stock exists | 0 / reserved +allocated | Unique source/idempotency |
| PENDING → CONFIRMED | Approved payment/cash policy and valid allocation | 0 / 0 | Revalidate source and stock atomically |
| PENDING/CONFIRMED → PARTIALLY_CONSUMED | Production/issue consumes part | physical −q / reserved −q | Unique consume operation |
| PENDING → RELEASED | Failure/cancel/manual expiry | 0 / reserved −outstanding | Release once |
| PENDING → EXPIRED | Expiry check/worker while still pending | 0 / reserved −outstanding | Conditional transition/idempotent |
| CONFIRMED/PARTIALLY_CONSUMED → RELEASED | Cancellation or unused quantity release | 0 / reserved −remainder | Consumed portion cannot release |
| PARTIALLY_CONSUMED → CONSUMED | All allocated quantity consumed | physical −remainder / reserved −remainder | Parent/child reconciliation |
| nonterminal → CANCELLED | Source cancellation permitted | 0 / release eligible remainder | Actor, source policy and audit |

Terminal states: CONSUMED, RELEASED, EXPIRED, CANCELLED. Reopening creates a new reservation; released stock is not reused from old rows. State and item totals update under lock/version. Unique command keys and conditional status changes prevent duplicate consumption/release.

Candidate timing: cart add does not reserve; cash confirmation reserves; online attempt may create illustrative 15-minute temporary hold; successful payment confirms; failed/expired attempt releases. This is not approved. Confirmed reservation does not expire solely on initial timer. Late payment after expiry must not auto-confirm if stock is gone; preserve payment/order facts for Finance reconciliation and attempt a fresh reservation only through authorized recovery.

Default multi-item/multi-lot behavior proposed all-or-nothing: rollback all if any required line cannot be fully allocated; partial allocation requires policy. Per allocation: allocated=consumed+released+outstanding; item totals equal child sums; balance reserved cannot exceed eligible on-hand. Trace: OQ-INV-001/002/003, OQ-FIN-003/004/006/007, OQ-PROD-001.
