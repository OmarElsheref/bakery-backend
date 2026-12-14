# Batch Traceability and Lot Genealogy

Backward chain: supplier -> Phase 4.5 purchase order/revision -> GoodsReceipt/ReceiptLot -> Phase 4.6 Ingredient InventoryLot -> ProductionBatchInput -> ProductionBatch -> ProductionBatchOutput -> finished InventoryLot -> future Sales order line. Phase 4.6 transfer movement and lot references preserve branch custody. Every edge is a typed FK/source reference; no generic polymorphic genealogy table is required in the first proposal.

One batch can consume multiple lots and produce multiple output lots. Semi-finished output is a ProductVariant InventoryItem and can later appear as a batch input. Rework links original output, rework batch and new lots. Substitution preserves both original RecipeIngredient and actual substitute item/rule. Split/merged lots must retain explicit source/target operation links in Inventory and batch input/output facts.

Backward query: start from finished InventoryLot or ProductVariant, find its ProductionBatchOutput, batch inputs and actual InventoryLot IDs, then receipt lots/supplier trace. Forward query: start from ingredient lot, find movement/source batch inputs, all batch outputs/lots, inventory transfers/locations and future orders. Report quantity and branch at each link; do not imply full remaining-lot quantity was consumed when only a portion was used.

Indexes: unique output InventoryLot/source movement; input `(inventory_lot_id,batch_id)`; output `(inventory_lot_id,batch_id)`; movement source operation; receipt lot supplier/batch; transfer endpoint. A dedicated genealogy projection is unnecessary unless query volume proves it; projection is rebuildable and never authoritative. Recall workflow/APIs, legal retention and lot split policy remain open. Trace FR-PROD-002, FR-INV-004, NFR-DATA-002.
