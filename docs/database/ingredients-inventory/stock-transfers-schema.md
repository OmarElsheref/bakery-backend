# Stock Transfers

> **Status: Proposed inter-location custody workflow.** Creating a transfer does not move stock; dispatch does.

StockTransfer table: id uuid PK; unique transfer number; source and destination Branch FKs; source and destination StockLocation FKs; requester User; status; expected delivery; requested/approved/dispatched/received times; approver/dispatcher IDs; row version; notes and timestamps.

StockTransferItem table: id uuid PK; transfer FK; line number; InventoryItem FK; optional InventoryLot FK; requested/approved/dispatched/accepted base quantity; cost/currency snapshot; optional original unit/conversion snapshot; notes. Unique transfer/line. Lost/damaged/rejected amounts derive from receipt evidence or reconciled projections, not editable copies.

Composite FKs prove each location belongs to the declared branch. Source and destination must differ; same-branch location transfers are allowed. Cross-branch authorization is checked independently at both ends by existing RBAC/employee assignment.

Requested, approved, dispatched and received are separate facts. Dispatch cannot exceed approval or eligible unreserved stock. Lot/cost persist. Dispatch decreases source and increases controlled transit atomically; destination becomes available only after accepted receipt. Transfer is not purchase or sale revenue. FKs RESTRICT.

Indexes: unique number; source branch/status/date; destination branch/status/date; unique transfer/line; open transfer by expected date. Trace: FR-INV-006; BR-INV-007; WF-013; OQ-ORG-003, OQ-INV-003/004/006.
