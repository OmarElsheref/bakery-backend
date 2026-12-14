# Ingredients

> **Status: Proposed.** Ingredient is shared material identity, not stock, purchase, recipe or customer Product.

Ingredient → ingredients fields: id uuid PK; ingredient_code varchar(64) NOT NULL UNIQUE; category_id uuid FK IngredientCategory; name_en varchar(180) required; name_ar nullable; description nullable; base_unit_id FK UnitOfMeasure; material_class text RAW_INGREDIENT/PACKAGING; is_perishable boolean default false; storage_instructions text nullable; shelf_life_days integer nullable; min_temperature_c/max_temperature_c numeric(6,2) nullable; status ACTIVE/ARCHIVED; created/updated actor User FKs; UTC timestamps; archived_at nullable.

CHECKs require nonblank code/name and positive shelf life if present; min temperature <= max. Temperatures/shelf life are descriptive, not safety thresholds. Expiry is lot-specific. Code is never reused. Historical FKs RESTRICT; archive rather than delete.

Do not create Flour/Dairy/Packaging subtype tables: shared sourcing, units and lots fit one Ingredient plus class. Recipe lines reference InventoryItem and its Ingredient subtype under the proposed [Phase 4.7 design](../recipes-production/recipe-ingredients-schema.md); ingredient allergen composition remains unresolved and Catalog claims do not imply food safety. Ingredient may exist before stock; active stockable ingredient has one InventoryItem. Lot and expiry tracking requirements live once on InventoryItem and are surfaced through Ingredient management. Expiration REQUIRED implies lot REQUIRED. Index unique code; (category_id,status,name_en,id); base_unit_id. Trace: FR-INV-001 APPROVED, FR-INV-002 PROPOSED, FR-PROC-001/002 PROPOSED, FR-PROD-001 PROPOSED, BR-INV-004 PROPOSED; OQ-INV-004/006, OQ-PROD-002 OPEN.
