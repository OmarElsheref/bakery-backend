# Ingredient Categories

> **Status: Proposed.** Internal material taxonomy, separate from customer-facing ProductCategory.

IngredientCategory → ingredient_categories: id uuid PK; code varchar(64) NOT NULL UNIQUE; name_en varchar(120) required; name_ar nullable; description text nullable; parent_id uuid nullable self-FK; display_order integer DEFAULT 0; status text ACTIVE/ARCHIVED; created_at/updated_at timestamptz; archived_at nullable.

Codes remain unique after archival. Self-parent is denied by CHECK. Longer cycles require serialized recursive validation under a category-tree lock or SERIALIZABLE transaction. Parent FK RESTRICT. Referenced categories are archived, not deleted. Dry goods, dairy, chocolate, fruit, packaging and decorations are illustrative rows, never enum values. This is not the Product category model.

Indexes: unique code; (parent_id,display_order,id); (status,display_order,id). Trace: FR-INV-001 APPROVED (scope); FR-INV-002 PROPOSED; BR-INV-001 PROPOSED; OQ-INV-006 OPEN.
