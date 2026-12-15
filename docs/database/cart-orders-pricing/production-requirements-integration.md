# Production Requirements Integration

`OrderProductionRequirement` links an order item to Production's required ProductVariant output InventoryItem, exact output quantity/unit, accepted Catalog configuration/version digest, selected RecipeVersion when resolved, required completion instant, capacity basis/reference, future ProductionOrder/ProductionOrderItem and relevant batch refs, and requirement status. Production owns manufacturing execution, recipe selection, scheduling, capacity, quality and actual yield; Sales does not create Production tables or calculate recipes.

Support future ready-made, make-to-order and mixed orders by line. A ready-made item points to existing finished stock reservation; a made-to-order item points to Production requirement and ingredient/capacity reservation. Do not reserve/consume both finished units and ingredients for the same fulfillable quantity. Production may split one requirement across batches; output becomes fulfillable only when Production and Inventory confirm accepted output/available quantity.

If Production cannot promise requested time/capacity, checkout fails or offers a newly accepted date/alternative. Recipe version/effective policy and hybrid behavior remain OQ-PROD-001..004. Trace FR-PROD-001..005, BR-PROD-001..006, FR-SALES-004/005; NFR-CONC-001/TX-001.
