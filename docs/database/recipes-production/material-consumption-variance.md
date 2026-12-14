# Material Consumption Variance

For the same item/base unit and same approved batch output scope:

- `Consumption Variance = Actual Issued Minus Returned - Planned Gross Quantity`.
- `Variance Percent = Variance / Planned Gross Quantity * 100` when planned quantity is nonzero.
- If planned is zero, percentage is undefined; report absolute variance and an exception, never divide by zero.

A favorable/unfavorable label depends on material/process and must not assume that more input is always adverse. Convert through the exact UOM version before comparing; incompatible dimensions cannot be combined. Preserve planned recipe quantity, scaled quantity, actual issue, returns, substitution, conversion, unit cost and responsible actor as separate snapshots.

Reduced consumption releases unused reservation; additional consumption requires an authorized new allocation. Approved substitution compares the actual InventoryItem to the original RecipeIngredient only through its rule. Preparation process loss is a subset of issued quantity; stockroom disposal is a separate InventoryWasteRecord and movement. Do not subtract either twice. Reporting groups by item/version/branch and consistent base unit. Trace FR-PROD-002/003, BR-PROD-002/006, OQ-PROD-002, OQ-INV-006.
