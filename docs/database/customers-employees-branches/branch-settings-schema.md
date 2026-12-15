# Branch Settings: Ownership Evaluation

> **Decision status: Proposed consolidation; no generic `BranchSetting` entity is included.**

## Why no generic settings table

No approved requirement enumerates a durable set of Organization-owned branch settings with an independent lifecycle. A JSON blob or arbitrary key/value table would obscure types, ownership, validation, indexing, and versioning. The 11-entity model therefore does not add `branch_settings`.

| Candidate | Owning domain / treatment |
| --- | --- |
| `delivery_enabled`, delivery zones/fees, slots/capacity | Fulfillment owns supported delivery modes, service area, pricing, capacity, and operational availability. A Branch can be the FK context; do not duplicate settings here. |
| `pickup_enabled` | Fulfillment owns pickup workflow/capability. |
| `online_ordering_enabled`, temporary order acceptance | Sales/Orders owns order intake policy and reconciliation with branch lifecycle (see [Phase 4.8](../cart-orders-pricing/checkout-validation.md)). Do not create a second `is_open` or acceptance truth here. |
| Preparation defaults/capacity | Production owns scheduling, lead times, capacity, and preparation constraints. |
| Inventory/catalog availability | Inventory owns stock; Catalog owns publication/branch exposure configuration. Neither is a Branch setting. |
| Product pricing | Catalog/Sales owns price and confirmed-order snapshots; OQ-ORG-002 remains open. |
| Operational notice | Content or Engagement owns customer-facing copy/scheduling unless an accepted Organization workflow establishes a typed branch notice. |
| Payment provider credentials/secrets | Never branch settings; use deployment secret management and the Payments owner. |

If an accepted operational requirement later identifies a genuinely Branch-owned value, prefer a named typed column on `branches` for a small stable set or an explicit versioned typed extension for a separately managed domain. State its writer, reader, constraint, effective dates, audit, and retention before adding it. Do not permit arbitrary dashboard keys or store credentials.

Branch status plus weekly/special hours defines organizational lifecycle and recurring schedule only. It must not be treated as a final availability calculation: Sales, Fulfillment, Catalog, Inventory, and Production must apply their own constraints.

**Trace:** FR-ORG-002/004; BR-ORG-002/004; OQ-ORG-001/002/003, OQ-ADM-001, OQ-DATA-001.
