# Procurement Transactions, Concurrency, and Idempotency

> **Status: Proposed future behavior.** No transaction or inventory operation is implemented.

| Workflow | Atomic records/validations | Race control |
| --- | --- | --- |
| Supplier approval/suspension | Change Supplier state + append SupplierStatusHistory; verify actor and current state | Lock Supplier/expected status; optimistic row version; reject stale transition. |
| Supplier price update | Append quote/history, close prior approved interval, capture approver if policy exists | Lock supplier item+currency; exclusion constraint or serialized range check. |
| PO draft and number allocation | Create root, first revision, stable line IDs, history and actor context | Database sequence/counter lock; unique number; idempotent command at future API boundary. |
| PO submission/revision | Freeze complete revision/lines, select effective policy version, instantiate required approvals, update current revision number | Lock root and compare row version; all rows same transaction; post-submit rows are immutable. |
| Approval decision | Lock revision + exact approval slot; authorize current permission/branch and separation; record immutable decision; evaluate complete slots | Unique revision/step/slot; unique distinct actor if required; retries return existing decision or conflict. |
| Commitment/issue to supplier | Confirm exact submitted revision approved/no-step, supplier active policy, branch/location; set committed_at and root OPEN + status history | Lock PO/revision, compare version and policy snapshot; only one active commitment revision state. External send is an idempotent command/outbox, not assumed rolled back with DB. |
| Partial GoodsReceipt creation | Create receipt/items/lots with exact committed revision and idempotency key; validate branch/location/unit context | Unique `(branch,idempotency_key)`; lock affected PO revision item(s) to check cumulative quantity. |
| Quality inspection completion | Insert final inspection attempt, supersede prior slice if authorized, recompute quantity reconciliation and discrepancy; actor/time/reason | Lock receipt item/lot target; ensure no overlap/double coverage; unique attempt/current decision. |
| Receipt posting to Inventory | Verify no duplicate, all posted slice quantities final, unit conversion approved and cumulative commitment bound; post accepted quantity and mark receipt | Shared DB transaction preferred; otherwise transactional outbox + idempotent Inventory consumer. Unique posting key/reference protects retries. |
| Discrepancy resolution | Preserve original expected/actual record; append resolution/approval; coordinate new revision/receipt where needed | Lock discrepancy + PO line; prevent two resolutions or tolerance use over limit. |
| Return approval/dispatch | Validate accepted source quantity, lot, no duplicate active return and source stock available; record approval; ask Inventory for reservation/movement and set dispatch reference | Lock Inventory lot/return source; unique idempotency key; Inventory owns stock reservation and return movement. |
| PO closure | Sum accepted/rejected/pending/unreceived/residual cancellation for current committed revisions; verify no open inspection/discrepancy obligations; append status event | Lock PO and all outstanding lines in stable order; compare expected version and recalculate inside transaction. |

## Database-enforced vs transaction-enforced facts

Database constraints should enforce IDs/FKs, stable numbers, nonnegative/positive row amounts, valid date ranges, unique revisions, one decision per approval slot, idempotency uniqueness, and same-parent composite relations. Application/transaction validation enforces policy selection, actor permission and branch scope, approval completion, revision quantity cannot invalidate accepted receipts, sum of lot/inspection quantities, no duplicate inspection coverage, current available stock for returns, and full PO close preconditions. Cross-row checks are re-evaluated within the lock/transaction; validating only in a controller is unsafe.

## Locking and retries

Use a stable lock order such as PO root → revision line → receipt/inspection → discrepancy/return; Inventory then locks its location/lot through its owning contract. Avoid a database lock while contacting supplier, document storage or payment provider. Deadlock/serialization retries are bounded, idempotent and re-read every affected total/policy. PostgreSQL concurrency behavior must be tested on independent connections after Phase 4.6; Vitest unit tests cannot prove a row-lock or exclusion constraint. Audit records retain actor/action/target/branch/time/reason where applicable and remain separate from Pino request logs.

**Trace:** BR-INV-002/006/008/009; BR-ORG-003; BR-AUD-001; NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001, NFR-TEST-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006.

