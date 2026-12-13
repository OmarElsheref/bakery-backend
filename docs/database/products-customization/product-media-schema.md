# Product Media Metadata

> **Status: Proposed metadata only.** Binary images/videos and storage-provider integration are excluded.

## Entity: `ProductMedia` → `product_media`

| Column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Media-record ID. |
| `product_id` | `productId` | `uuid` | NOT NULL FK → `products.id` | Product owner and composite variant scope. |
| `product_variant_id` | `productVariantId` | `uuid` | NULL composite FK → same product's variant | Optional variant-specific media. |
| `media_kind` | `mediaKind` | `text` | NOT NULL | IMAGE; VIDEO only when video support is approved. |
| `storage_reference` | `storageReference` | `varchar(512)` | NOT NULL | Provider-neutral opaque object key/reference, not a provider URL or credential. |
| `mime_type` | `mimeType` | `varchar(100)` | NOT NULL | Allowlisted validated content type. |
| `file_size_bytes` | `fileSizeBytes` | `bigint` | NOT NULL | Validated positive byte size. |
| `width_px` / `height_px` | `widthPx` / `heightPx` | `integer` | NULL | Optional image/video dimensions. |
| `duration_ms` | `durationMs` | `bigint` | NULL | Optional video duration. |
| `alt_text_en` / `alt_text_ar` | matching camelCase | `varchar(300)` | English required for public image; Arabic nullable | Accessible localized alternative text. |
| `caption_en` / `caption_ar` | matching camelCase | `varchar(300)` | NULL | Optional visible captions. |
| `display_order` | `displayOrder` | `integer` | NOT NULL DEFAULT 0 | Ordering inside product/variant scope. |
| `is_primary` | `isPrimary` | `boolean` | NOT NULL DEFAULT false | Primary image in its scope. |
| `media_status` | `mediaStatus` | `text` | NOT NULL | DRAFT, ACTIVE, REJECTED, ARCHIVED; check constrained. |
| `created_by_user_id` | `createdByUserId` | `uuid` | NULL FK → `users.id` | Upload/configuration actor. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC instants. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Controlled retirement. |

PK UUID. Product FK, composite `(product_id, product_variant_id)` FK to the same ProductVariant, and User actor FK use `ON DELETE RESTRICT`. A check requires nonnegative display order, positive size, bounded dimensions/duration when present, valid status, image MIME allowlist for IMAGE, and paired width/height. Public media must be ACTIVE and pass later content scanning/review. Client-provided MIME is not trusted; actual file signatures, decompression/resource limits, and malware/image validation belong to a future upload adapter.

Primary-image uniqueness is scope-specific: one active primary where `product_variant_id IS NULL` per product, and one active primary per `(product_id, product_variant_id)` for variant media. Use partial unique indexes or a reviewed equivalent. Index `(product_id, media_status, display_order, id)` and `(product_variant_id, media_status, display_order)` for ordered reads; do not store Base64/binary payloads in PostgreSQL.

Archiving a product/variant does not delete media history. Removing a storage object requires an explicit retention/reference cleanup job later; database archival does not claim the object is erased. Restrict storage references to approved object-key format and keep signed URLs/provider credentials outside Catalog. Media fields and moderation metadata must not contain secrets or unsafe user HTML.

**Trace:** FR-CAT-002/003/006; SCR-007/008/009; OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
