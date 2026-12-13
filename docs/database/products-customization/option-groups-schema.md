# Reusable Option Groups

> **Status: Proposed catalogue definitions.** Selection policy, cardinality, and customer wording stay product-specific and unresolved under FR-CAT-008/OQ-CAT-002.

## Purpose and ownership

`OptionGroup` (`option_groups`) is a reusable, admin-maintained definition such as `SIZE`, `FILLING`, `FLAVOR`, `DECORATION`, `PACKAGING`, or `ADD_ON`. It belongs to Catalog and provides bilingual labels and the broad selection shape. It does not say that a particular product uses the group, that a selection is required, that a value is available at a branch, or what it costs. Those facts belong to versioned `ProductOptionGroup` and `ProductOptionValue` rows.

## Proposed attributes

| Column | Prisma field | PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable definition identifier. |
| `code` | `code` | `varchar(64)` | NOT NULL UNIQUE | Stable machine code, never translated or recycled. |
| `name_en`, `name_ar` | `nameEn`, `nameAr` | `varchar(140)` | English required, Arabic nullable | Default bilingual group label. |
| `description_en`, `description_ar` | `descriptionEn`, `descriptionAr` | `text` | NULL | Optional explanatory copy. |
| `selection_type` | `selectionType` | `text` | NOT NULL | Candidate `SINGLE` or `MULTIPLE`, enforced by a check. |
| `status` | `status` | `text` | NOT NULL DEFAULT `ACTIVE` | Candidate `ACTIVE`/`ARCHIVED`; check constrained. |
| `created_at`, `updated_at` | `createdAt`, `updatedAt` | `timestamptz` | NOT NULL | UTC event instants. |

Use `ON DELETE RESTRICT` from configured mappings. A group is archived rather than deleted once referenced. Unique code is global and remains reserved after archive. Index status/code only for actual admin lookups; the unique code index already serves equality lookup.

## Selection and cardinality

`selection_type` expresses the UI-level shape only. For a `SINGLE` group, each product configuration must set `max_selections <= 1`; `MULTIPLE` permits more than one. On the product mapping, `min_selections >= 0`, `max_selections >= min_selections`, and a non-null maximum cannot be negative. “Required” is derived as `min_selections > 0`, so there is no second required boolean that can disagree. A zero maximum may be used only as an explicit disabled/no-choice mapping; prefer `is_available=false` for an unavailable mapping.

Whether selection counts distinct values or repeated quantities is a separate policy. Initial design assumes the customer selects distinct configured values, while per-value quantity bounds are separately explicit. Do not infer unlimited selection from NULL until OQ-CAT-002 defines it; this draft treats NULL maximum as unbounded within the finite configured values and any explicit value quantity cap.

## Lifecycle, security, and traceability

Only authorized Catalog administration can maintain definitions. Externally displayed data is public only through a published product configuration. Group edits do not mutate an already published configuration's customer-facing label: configuration mapping can override bilingual labels, and any display-critical reused values must be copied/versioned in the published configuration snapshot or blocked from editing while referenced. The implementation phase must choose one precise snapshot mechanism.

Do not add size/flavor/filling/add-on names as application enums. These are rows. The `SINGLE`/`MULTIPLE` structural selector may be a database check or enum, but proposed text+check preserves extensibility. No personal data; retain archived definitions and historical references.

**Trace:** FR-CAT-004/008; BR-PRC-002/003; WF-004; SCR-009; OQ-CAT-002.

