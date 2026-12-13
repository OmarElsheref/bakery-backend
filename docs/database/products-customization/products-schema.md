# Product Schema

> **Status: Proposed.** Product identity is distinct from sellable SKU, stock, recipe, order line, and calculated availability.

## Entity: `Product` → `products`

| Column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable catalog product key. |
| `product_code` | `productCode` | `varchar(64)` | NOT NULL UNIQUE | Stable internal/business catalog code, never recycled. SKU is stored separately on ProductVariant. |
| `slug` | `slug` | `varchar(180)` | NOT NULL UNIQUE | Stable public product URL identifier; unique across archived records to avoid URL reuse. |
| `name_en` / `name_ar` | `nameEn` / `nameAr` | `varchar(180)` | English NOT NULL, Arabic nullable | Bilingual public title. |
| `short_description_en` / `short_description_ar` | matching camelCase | `varchar(500)` | NULL | Optional card copy. |
| `description_en` / `description_ar` | matching camelCase | `text` | NULL | Bilingual full copy. |
| `product_type` | `productType` | `text` | NOT NULL | Candidate SIMPLE, CUSTOMIZABLE, BUNDLE; check constrained. |
| `default_preparation_minutes` | `defaultPreparationMinutes` | `integer` | NULL | Optional presentation estimate; a variant can override. Not production capacity or promise. |
| `publication_status` | `publicationStatus` | `text` | NOT NULL | Candidate DRAFT, PUBLISHED, UNPUBLISHED, ARCHIVED; check constrained. |
| `published_at` | `publishedAt` | `timestamptz` | NULL | Publication event instant. |
| `created_by_user_id` / `updated_by_user_id` | matching camelCase | `uuid` | NULL FKs → `users.id` | Actor attribution for controlled create/update/import. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC instants. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Archive marker; products with historical references are retained. |

Product’s public visibility is derived from `publication_status=PUBLISHED`, active configuration, category/media prerequisites, and branch offering. No independent `is_visible` boolean duplicates those facts. A future UNLISTED/shareable mode needs an explicit visibility policy before it is added.

## Keys and associations

PK UUID; unique `product_code` and `slug`; actor FKs to Phase 4.2 `users.id` use `ON DELETE RESTRICT`. `ProductCategory`, `ProductMedia`, `ProductTag`, `ProductAllergen`, `ProductConfigurationVersion`, `ProductVariant`, `BranchProduct`, and ProductStatusHistory reference Product and preserve the association/history. Product code/slug uniqueness is not released by archival.

Candidate checks: nonblank code and English name; supported product_type/publication_status; nonnegative preparation estimate; publication timestamp/status consistency. Query indexes are status plus created/published time for admin, and `(publication_status, name_en)` only if observed queries need it. Search-specific GIN indexes are documented separately. No rating, review count, stock, sales, favorite count, recipe cost, or order aggregate is stored on Product.

## Product type and fulfillment classification

- `SIMPLE`: no customer configuration required beyond selecting its sellable variant.
- `CUSTOMIZABLE`: one or more product-specific option groups/custom fields. Some size/recipe-defining choices may select a stable variant; optional add-ons do not make new SKUs.
- `BUNDLE`: proposed fixed composition through ProductBundleComponent. Component reservation/consumption and bundle eligibility remain Inventory/Production policy; bundle price is independently configured on a sellable variant, not calculated from component prices.

Product type is commercial/catalog classification. READY_MADE, MADE_TO_ORDER, or HYBRID is on each ProductVariant because inventory/recipe identity can vary by variant; these are proposed values and do not implement inventory, recipes, production capacity, or availability. Whether a product mixes different fulfillment modes needs owner review under OQ-PROD-001.

## Price and derived starting price

There is no `base_price` or `starting_price` column. Every published sellable variant has an authoritative effective `ProductPriceHistory` row per supported currency. A simple product has one default variant whose price acts as its base. A card’s “starting price” is computed as the minimum current eligible variant price under the selected currency and branch visibility rules; it is not stored or maintained as a second source. EGP and all reference values remain examples; OQ-FIN-001 decides currency policy.

## Publication and history

A Product can be drafted before categories, variants, prices, or options are ready. The authorized publication transaction checks the prerequisites described in [product lifecycle](product-lifecycle-schema.md), publishes a configuration version, records ProductStatusHistory, and only then exposes product reads. Unpublishing or archiving prevents new public selection but does not delete variants, price history, media, snapshots, recipe links, or stock references. Restoration is a new audited transition, not a physical undelete.

**Sensitivity/trace:** Public commercial content and unpublished business information; admin writes require Identity permission/scope and safe audit. FR-CAT-001..009; BR-PRC-001..006/008; DEC-003/008/009/010; OQ-CAT-001..003, OQ-ORG-002, OQ-PROD-001, OQ-DATA-001, OQ-AUD-001/002.
