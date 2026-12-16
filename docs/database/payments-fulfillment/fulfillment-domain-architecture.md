# Fulfillment domain architecture

Fulfillment owns serviceability, delivery/pickup method, promised slot, capacity reservation, dispatch/agent assignment, attempts, proof and handoff status. Sales owns accepted commercial terms and the immutable Order; Finance owns payment; Inventory owns stock reservation/movements; Production owns production schedule/resources; Organization owns Branch, employee membership, hours and special hours; Identity owns permissions.

The order stores a confirmed snapshot/reference for fulfillment mode, branch, recipient/address or pickup instructions, accepted slot and fee. Fulfillment records operational progress independently. A typed public contract mediates between modules; no cross-module repository writes. Branch changes, partial fulfillment, split branches and rescheduling require explicit rules and revalidation. One fulfillment per order is a candidate default, not an approved cardinality; model item allocation if partial fulfillment is later approved.

Slot capacity must coordinate with Production promise capacity, Inventory reservation and branch working hours through idempotent commands and recovery. Do not hold cross-domain locks or database transactions across modules. Failure after partial reservation triggers a compensating release with an audit record; never fake atomicity across independent owners.

Service zones/fees, cutoff/lead times, holidays, delivery model, tracking/privacy and operational ownership remain open under OQ-FUL-001..004. No map/geospatial extension, carrier, live GPS or dispatch API is selected.
