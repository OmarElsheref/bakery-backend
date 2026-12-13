# Reusable Option Values

> **Status: Proposed.** Reusable value definitions are distinct from a product's availability, price, default, and displayed snapshot.

## `OptionValue` (`option_values`)

Each value belongs to exactly one reusable `OptionGroup`, for example `SIZE_8_IN` in `SIZE` or `HAZELNUT_PRALINE` in `FILLING`. Proposed fields:

| Column | Prisma field | PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable value key. |
| `option_group_id` | `optionGroupId` | `uuid` | NOT NULL FK | Owning reusable group. |
| `code` | `code` | `varchar(64)` | NOT NULL | Stable group-scoped value code. |
| `label_en`, `label_ar` | `labelEn`, `labelAr` | `varchar(180)` | English required; Arabic nullable | Bilingual label. |
| `description_en`, `description_ar` | `descriptionEn`, `descriptionAr` | `text` | NULL | Optional explanation. |
| `media_reference` | `mediaReference` | `varchar(512)` | NULL | Opaque reference understood by a future media boundary; not a URL/provider contract or binary payload. |
| `dimension_mm` | `dimensionMm` | `numeric(8,2)` | NULL | Typed size measurement, if meaningful. |
| `servings_min`, `servings_max` | `servingsMin`, `servingsMax` | `integer` | NULL | Optional serving interval. |
| `weight_grams` | `weightGrams` | `numeric(10,2)` | NULL | Optional physical weight. |
| `color_hex` | `colorHex` | `varchar(7)` | NULL | Optional `#RRGGBB` presentation color. |
| `display_order` | `displayOrder` | `integer` | NOT NULL DEFAULT 0 | Deterministic order within group. |
| `status` | `status` | `text` | NOT NULL DEFAULT `ACTIVE` | Candidate `ACTIVE`/`ARCHIVED`. |
| `created_at`, `updated_at` | `createdAt`, `updatedAt` | `timestamptz` | NOT NULL | UTC instants. |

The exact typed attributes should be reduced to those actually used by owner-approved product workflows. They are optional, group-sensitive data; do not add an unrestricted JSON/key-value attribute bag. A group-scoped unique key `(option_group_id, code)` prevents duplicate meanings. A composite unique `(option_group_id, id)` supports a composite FK from product mappings that proves the selected value belongs to the mapped group. The group FK is `ON DELETE RESTRICT`; archived values remain addressable by historical configuration.

Checks require positive dimensions/weight when present, positive serving counts with `servings_min <= servings_max`, nonnegative display order, and valid color syntax. An optional `media_reference` is not sufficient to guarantee a file exists; future media ownership must define lifecycle and access. Do not persist uploaded bytes here.

## Reuse versus product configuration

The reusable value provides a code and default bilingual content. `ProductOptionValue` decides whether it is offered by a product/configuration version, its product-specific override labels, price delta/basis, default status, selection quantity, and availability. This boundary permits the same reusable value to be free for one product and paid for another without changing its global definition. Published orders later snapshot the chosen value's display label and terms in Sales; this phase stores no customer selection.

Archiving a value prevents it from being newly attached to drafts; it does not erase published history. Publishing a new configuration must reject archived values unless the owner explicitly approves grandfathering semantics. Reusable-label edits must not silently rewrite customer-visible historical order text.

**Trace:** FR-CAT-004/008; BR-PRC-002/004; WF-004; SCR-009; OQ-CAT-002.

