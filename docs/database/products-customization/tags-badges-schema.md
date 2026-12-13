# Product Tags and Badges

> **Status: Proposed editorial tags.** Dynamic/computed badges are not stored as product facts.

## Entities: `Tag` → `tags`; `ProductTag` → `product_tags`

`Tag` fields: UUID `id` PK; stable lowercase `tag_code varchar(64)` unique; bilingual `label_en` required and `label_ar` optional; optional bilingual descriptions; `tag_status` ACTIVE/ARCHIVED; timestamps and archive actor. Do not hardcode category/tag names as enums or seed example labels in this phase.

`ProductTag` fields: UUID `id` PK; `product_id` FK; `tag_id` FK; `display_order integer`; `created_at`; `archived_at`. Unique active `(product_id, tag_id)` prevents duplicates while preserving association history. Both FKs use `ON DELETE RESTRICT`; index `(product_id, archived_at, display_order)` for product-card labels and `(tag_id, archived_at, product_id)` for tag filtering. Tag archive hides it from new catalog responses but retains associations/history.

Examples such as `NEW` or `SEASONAL` can be editorial tags if an authorized editor maintains their status. `BEST_SELLER` must either be a transparent editorial label or be computed by Sales/Analytics under an approved sales window/calculation; an arbitrary tag must not masquerade as calculated performance. A badge should carry a source/classification if consumers need to distinguish computed from editorial.

Tags such as “Eggless” or “Nut Free” are never allergen/dietary proof. Customer-facing safety details come from scoped, reviewed `ProductAllergen` assessments and future recipe/ingredient data. Tag labels must not alter availability, price, authorization, production, or safety logic.

**Trace:** FR-CAT-001/002/006; SCR-007/008; OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
