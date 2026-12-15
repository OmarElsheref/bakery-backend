# Branch Switching

Branch is explicit Cart context, not an inferred default. Switching can change Catalog offer, price, stock, production feasibility/lead time, delivery eligibility/fee and pickup choices. Never silently move a cart/order to another branch (OQ-FUL-004 remains open).

Proposed flow: read cart and expected version; validate target Branch active under Organization/Fulfillment policy; recalculate every item through Catalog/Inventory/Production/Fulfillment/Marketing contracts; create a preview quote for the new branch; require customer acceptance; atomically change `branch_id`, increment version and invalidate old quotes. If a line is unavailable, return a line-specific reason and leave the old cart unchanged. A confirmed order keeps its historical branch; moving it later requires a requested/approved revision and resource revalidation.

Delivery slots/zones belong to Fulfillment; Branch ID alone proves no serviceability. Catalog branch offer is not stock truth. No branch transfer movement or branch-specific price override is created here. Trace FR-CAT-007, FR-SALES-004, BR-PRC-009, BR-SALES-002; OQ-ORG-002, OQ-SALES-002, OQ-FUL-001..004, OQ-INV-001, OQ-PROD-001.
