# Production Costing and Inventory Valuation

Inventory owns stock quantity/movement and its InventoryCostHistory. Production owns production cost evidence. On accepted output posting, Production supplies the linked output MovementEntry, quantity, currency and preliminary/final cost basis under Inventory's posting contract. Inventory alone updates StockBalance and valuation history. Never duplicate a second finished-stock balance or rewrite a posted movement to apply late cost.

Possible policy: block valuation finalization until costs are complete, or post a clearly preliminary value followed by an append-only cost adjustment referencing the same source operation. The proposal does not choose. If released quality-approved stock precedes final cost, Inventory/Finance must define controlled reconciliation and reports must label preliminary value. One cost source is recognized once; input cost in Production and transfer into Inventory cannot both be counted as independent expense.

OQ-INV-005 chooses valuation method; FR/BR cost statuses remain open, as do OQ-FIN currency/accounting rules. FEFO lot selection is physical rotation, not cost valuation. No GL, WIP accounting, COGS, tax or financial close is implemented. Typed movement and cost-source references plus unique source-operation keys protect duplicate postings. Trace FR-INV-008 TBD, BR-INV-012 TBD, FR-PROD-003 PROPOSED.
