# Global and Item-Specific Unit Conversions

> **Status: Proposed exact conversion model.** Historical snapshots do not change when a definition changes.

UnitConversion → unit_conversions: id uuid PK; source_unit_id/target_unit_id FKs; factor numeric(30,15) candidate; dimension; effective_from required/effective_to nullable timestamptz (NULL means open-ended); version; status; actors/reason/timestamps. Factor > 0, units differ, end > start, dimensions equal. Unique source/target/version; one approved effective version per instant through exclusion or serialized pair lock.

Convention: target quantity = source quantity × factor. Canonical directed conversions point to a base unit; reciprocal is computed, not separately edited. KG→G = 1000, L→ML = 1000, DOZ→PC = 12 are examples only. No BAG/BOX global factor. Graph cycle checks require transactional validation.

IngredientUnitConversion → ingredient_unit_conversions: id uuid PK; ingredient_id/source_unit_id/target_base_unit_id FKs; factor numeric(30,15); package_quantity numeric(24,9) nullable; package code/label; effective interval; version/status; actor/reason/timestamps. Unique ingredient/source/version; target must match item's base unit. One flour bag = 25 KG and one egg carton = 30 pieces are examples.

Keep this relation ingredient-specific because Phase 4.5 supplier mapping references Ingredient. Future variant packaging needs concrete InventoryItemUnitConversion, not polymorphism. Volume-to-mass is allowed only with explicit validated item-specific density. Use exact numeric, never float; reject inexact base result or apply only approved explicit rounding. Store source quantity/unit, factor version, base quantity and rounding metadata with historical operations. Candidate precision is not approved. Trace: FR-INV-002, BR-INV-009, FR-PROC-002/003, FR-PROD-001; OQ-INV-006 OPEN.
