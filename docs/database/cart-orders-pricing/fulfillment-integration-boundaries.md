# Fulfillment Integration Boundaries

Fulfillment owns delivery and pickup modes, zones, fee rules, slots, branch capability, capacity, assignment, tracking and proof. Sales snapshots the accepted method, branch, requested promise/slot reference, fee and recipient/address details. This phase creates no delivery, pickup, slot, agent or dispatch entities.

Candidate first scope is whole-order fulfillment; partial fulfillment is not assumed. If later required, model per-item quantity and separate handoff facts, and reconcile fulfilled/cancelled quantities. Branch changes after checkout require an explicit change request and new price/resource validation; never silently reassign. Address is not required for pickup. Preserve local branch time-zone context for displayed slot and UTC instant for committed event; DST policy depends on Organization/Fulfillment decisions.

Delivery fee is an accepted commercial quote component, not part of a payment ledger. Order readiness can depend on Production and Inventory; handoff/proof remains Fulfillment-owned. OQ-FUL-001..004 and OQ-SALES-003 block final slot and change shape. Trace FR-FUL-001/002/003, BR-SALES-002/003.
