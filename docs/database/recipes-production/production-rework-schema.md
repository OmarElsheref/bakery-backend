# Production Rework

`ProductionReworkRecord` -> `production_rework_records`: UUID; original ProductionBatch and affected BatchOutput FKs; reason/assessment; approved rework RecipeVersion or controlled instruction snapshot; additional input requirements; approver/quality release actors; resulting rework ProductionBatch FK; disposition and timestamps; idempotency key. Unique original-output/rework sequence. Rework batch points back to record; cyclic FK creation order is handled by draft then finalize in one transaction.

Original output remains rejected/quarantined and immutable. Rework never edits original accepted quantity or reopens its movement. New inputs, labor, overhead and output are new batch facts and new Inventory operations. Final output may be a new lot with genealogy to original affected lot and all added input lots. If a lot is blended/transformed, Inventory lot trace and Production relationships must remain queryable.

Rework authorization requires branch scope, quality hold, permitted recipe/instructions, reviewed allergen/configuration impact and a new inspection. No unsafe salvage assumption. Costs are tagged REWORK and remain separate from first-pass yield; allocation treatment is open. Partial failure/cancel preserves issued quantities and links disposal/returns. Trace BR-PROD-006 TBD, WF-011/014, OQ-PROD-002, OQ-INV-005.
