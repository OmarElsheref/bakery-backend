# Recipes

> Proposed stable identity; versioned composition belongs to RecipeVersion, not mutable Recipe columns.

`Recipe` -> `recipes`: UUID PK; unique non-recycled `recipe_code varchar(64)`; bilingual names and descriptions; candidate classification `FINISHED_PRODUCT|SEMI_FINISHED|CUSTOM_PRODUCTION|REWORK_TEMPLATE`; `ACTIVE|ARCHIVED`; optional owner Branch; creator/updater User; row_version; UTC created/updated/archived timestamps.

Recipe has no mutable ingredient list, yield, price, SKU or release flag. RecipeOutput -> InventoryItem -> ProductVariant supplies catalog association, avoiding duplicated Product identity. A recipe may have alternate recipe families for one output; every order item selects one exact released version. No global default is inferred while OQ-PROD-001/002 remain open.

FKs to Branch and User use RESTRICT. Check nonblank code/name and known status/class. Unique code remains reserved after archival. Index `(status,classification,recipe_code)` and owner-branch/status. Archive only when no open plan/order requires selection; historical versions remain readable. Released recipe instructions are confidential business information: recipe read and cost read are separate dynamic-RBAC permissions. No hard delete.

Trace: FR-PROD-001 PROPOSED; BR-PROD-001/003 PROPOSED; WF-010 PROPOSED; OQ-PROD-002 OPEN.
