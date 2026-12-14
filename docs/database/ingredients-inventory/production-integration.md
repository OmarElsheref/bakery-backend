# Production Integration — Future Phase 4.7

> **Status: Forward contract only.** Phase 4.7 recipe and production schemas are not designed here.

Future Recipe/RecipeVersion references Ingredient and UnitOfMeasure; planned requirement converts to InventoryItem base unit and snapshots conversion version. Production order/batch links typed to InventoryOperation. ReservationAllocation pins location/lot and quantity. Consumption posts negative physical and matching reserved deltas once; actual quantity/yield and waste are separate source facts. Production output posts positive quantity against a stockable ProductVariant/InventoryItem and an output InventoryLot.

Lot genealogy: each output batch/lot must link to all consumed input lots and operation IDs through future production-consumption records; Inventory movements alone show stock effect but do not replace recipe/batch genealogy. Rework, substitutions, partial batches and yield variance remain OQ-PROD-002. Production capacity/scheduling remains OQ-PROD-003/004.

Made-to-order variant: reserve ingredients and production capacity when approved; do not create finished StockBalance until output is physically posted. Ready-made variant: reserve existing finished stock. Hybrid policy is unresolved under OQ-PROD-001. Avoid double reservation of ingredients already consumed into finished stock.

All consumed quantities revalidate lot quality/expiry at operation time and release matching reservation exactly once. Inventory records base-unit movement and cost snapshot; Production owns batch/recipe facts and Finance decides valuation/COGS treatment. No recipe, production API, schedule or schema is introduced in 4.6.

Trace: FR-PROD-001..005, BR-PROD-001..006, WF-010/011/012, NFR-TX-001/CONC-001/IDEMP-001; OQ-PROD-001..004, OQ-INV-002/005/006.
