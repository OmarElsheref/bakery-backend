# Delivery zones schema

`DeliveryZone` is a Fulfillment-owned serviceability label and matching definition, scoped to a business and optionally a Branch through `BranchDeliveryZone`. Suggested fields include ID, stable code/name, active/effective interval, match type and bounded normalized selectors (postal code, locality/area code), priority, branch link, and audited lifecycle. Do not store a second copy of CustomerAddress as a zone. Avoid exact home coordinates unless a later approved service requires them; no PostGIS is proposed.

When multiple enabled zones match, choose a deterministic rule (explicit priority, then specificity, with stable tie handling) or reject overlapping effective zones at owner review. The selected zone and rule version are snapshotted into the accepted quote/order/fulfillment reference so later edits do not rewrite historic eligibility. Branch capability and address validation remain separate checks.

Index active branch/effective dates and normalized matching keys according to actual lookup shape. Effective intervals must not overlap for the same uniquely addressed key unless the priority rule explicitly resolves it. Exact geographic taxonomy, overlap policy, data retention and delivery coverage require OQ-FUL-002/003.
