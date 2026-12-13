# Category Schema

> **Status: Proposed adjacency-list category model.** Names and codes are data, not application/database enums.

## Entity: `Category` → `categories`

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable category key. |
| `category_code` | `categoryCode` | `varchar(64)` | NOT NULL UNIQUE | Stable machine identifier; not a localized slug. |
| `slug` | `slug` | `varchar(180)` | NOT NULL UNIQUE | Globally unique URL segment. Hierarchical paths may be assembled from ancestor slugs; no materialized path or hierarchical slug is stored. |
| `parent_category_id` | `parentCategoryId` | `uuid` | NULL self-FK → `categories.id` | Adjacency-list parent; NULL for root. |
| `name_en` / `name_ar` | `nameEn` / `nameAr` | `varchar(140)` | English NOT NULL, Arabic nullable | Bilingual display names. |
| `description_en` / `description_ar` | `descriptionEn` / `descriptionAr` | `text` | NULL | Optional bilingual descriptions. |
| `image_reference` | `imageReference` | `varchar(512)` | NULL | Opaque reference to a future Media/Content-owned image object; not a URL, provider, or binary. |
| `image_alt_en` / `image_alt_ar` | `imageAltEn` / `imageAltAr` | `varchar(300)` | English nullable; Arabic nullable | Localized accessibility text for the optional category image. |
| `display_order` | `displayOrder` | `integer` | NOT NULL DEFAULT 0 | Stable within-parent ordering; ties resolved by code/id. |
| `category_status` | `categoryStatus` | `text` | NOT NULL | Proposed DRAFT, PUBLISHED, UNPUBLISHED, ARCHIVED; checked. |
| `published_at` | `publishedAt` | `timestamptz` | NULL | First/last publication policy TBD. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC instants; update authority TBD. |
| `archived_at` / `archived_by_user_id` | `archivedAt` / `archivedByUserId` | `timestamptz` / `uuid` | Nullable; actor FK to `users.id` | Controlled archival and actor. |

### Keys, constraints, and indexes

PK `id`; unique global `category_code` and `slug`; `parent_category_id` self-FK and archive actor FK use `ON DELETE RESTRICT`. A check forbids self-parenting, validates code/slug format, nonblank English name (or an approved localization policy), nonnegative display order, and status/publication timestamp consistency. Index `(parent_category_id, category_status, display_order, id)` supports nested category browsing; unique slug serves URL lookup. Do not create a closure table/materialized path without measured recursive-query need.

### Hierarchy, cycles, and depth

Adjacency list supports root/child navigation with recursive CTEs and simple parent changes. A row CHECK prevents only direct self-parenting; cycles such as A→B→C→A require application validation in a transaction. Lock a stable category-tree coordination row (or affected ancestors in deterministic order), walk the proposed parent's ancestors recursively, reject if the category being moved appears, then update. Concurrent moves serialize and recheck under the chosen isolation level. No maximum depth is imposed; the owner must set an API/UI/configurable limit if the product needs one. Public queries use a defensive traversal cap until a limit is accepted.

### Product links and archival

`ProductCategory` explicitly associates products, permits several categories, and optionally marks one primary. Archiving a category hides it from new public navigation but does not cascade-delete associations or products. Existing descendants remain attached to the archived parent; public navigation excludes the archived branch unless a later explicit reparent transaction is approved. A product may remain published but not appear in a category listing; the publication workflow should require a primary published category before first publication. Admin restores/reparents through authorized audited transactions.

Category image bytes/metadata lifecycle remain with a future media boundary; Category stores only an opaque reference and bilingual alt text. A reference is not proof that an object exists or is public. **Sensitivity/lifecycle/trace:** Editorial catalog data, public after publication. Retain referenced records and status history; no hard delete. FR-CAT-001/002/006; DEC-003/008; OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
