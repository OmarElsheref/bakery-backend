# Production Order Lifecycle

One status enum mixes approval, material readiness, schedule, execution and quality. Use separate dimensions with a valid-combination transaction check and append-only `ProductionStatusHistory`.

| Dimension | Proposed states |
| --- | --- |
| Approval | DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, CANCELLED |
| Schedule | UNSCHEDULED, PLANNED, SCHEDULED, ON_HOLD, CANCELLED |
| Materials | NOT_CHECKED, SHORT, PARTIALLY_RESERVED, RESERVED, PARTIALLY_ISSUED, ISSUED, RELEASED |
| Execution | NOT_STARTED, IN_PROGRESS, PARTIALLY_COMPLETE, COMPLETE, FAILED, CANCELLED |
| Quality | NOT_REQUIRED, PENDING, PARTIALLY_ACCEPTED, ACCEPTED, REJECTED, REWORK_REQUIRED, ON_HOLD |

Approval checks requester/source/scope, exact recipe/config snapshot and estimate policy. Schedule publishes a revision after resource checks. Material readiness references Inventory StockReservation; not a duplicate ledger. Start is blocked until rules pass or an audited override is authorized. Partial work creates batch facts. Cancellation never deletes posted input/output; Inventory releases only remaining reservation once.

Completion is derived when order-item output facts reconcile to requested quantity, all required quality dispositions are terminal and no batch remains active. Failure recovery retries an idempotent post or compensates; it does not reset history. Overrides/payment/order transitions remain owner decisions under OQ-PROD-001..004 and Sales/Finance open questions.
