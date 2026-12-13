# Product Domain Constraints and Indexes

> **Status: Proposed PostgreSQL design.** Indexes are tied to expected queries; exact query plans and Prisma/PostgreSQL compatibility must be verified after versions are pinned.

## Uniqueness and ownership invariants

| Invariant | Proposed database protection | Query/index purpose |
| --- | --- | --- |
| Stable product/category/option/tag/allergen codes and public product/category slugs do not collide | Unique btree on code; unique slug; codes/slugs remain reserved after archive | Admin lookup, direct product/category route lookup |
| Category relation is unique and only one active primary exists per Product | Unique `(product_id, category_id)` for retained association policy; partial unique `(product_id) WHERE is_primary AND archived_at IS NULL` | Product detail category list and category catalog filter |
| A media scope has one active primary image | Separate partial unique on `(product_id) WHERE variant_id IS NULL AND is_primary AND status='ACTIVE'`; another on `(product_id, variant_id)` for active variant media | Product card/detail media selection |
| Product and tag association is not duplicated | Partial unique `(product_id,tag_id) WHERE archived_at IS NULL`; archived assignments remain historical | Product card tags and tag filtering |
| Group values belong to their group; product mappings belong to one version/group | Unique `(option_group_id, code)` and `(option_group_id,id)`; composite FKs for mapping scope | Loading available values and rejecting cross-group submissions |
| One group mapping per configuration revision; one value mapping per group | Unique `(configuration_version_id, option_group_id)` and `(product_option_group_id, option_value_id)` | Configuration editor and quote validation |
| Option min/max is coherent; single-select does not allow >1 | Row checks plus publish validation against referenced OptionGroup selection type | Request/configuration validation |
| Defaults are available and satisfy requiredness/rules | Transactional publication validation; partial unique can enforce at most one default for a SINGLE group | Deterministic default configuration |
| Product and variant codes/SKUs are stable and unique | Unique product code/slug; unique `(product_id,sku)`; unique `(product_id,combination_key)` | Catalog route/SKU lookup and duplicate variant prevention |
| At most one active default variant | Partial unique `(product_id) WHERE is_default AND status='ACTIVE'`; publisher requires exactly one | Default SKU selection |
| ProductVariantValue cannot reference another product or configuration | Composite unique keys/FKs including `product_id`, version and group/value IDs; publish validates group cardinality | SKU construction, inventory reference integrity |
| Rule selectors cannot cross config/product boundaries | Composite FKs scoped to `configuration_version_id`; row checks for valid selector combinations | Bounded rule loading by version |
| Custom field codes unique per revision; type/limit combinations valid | Unique `(configuration_version_id,field_code)` and checks | Configured customer prompt lookup |
| Allergen assessment targets exactly one scope and no target crosses revision | CHECK on scope and null pattern; composite owner FKs; partial unique per scope+allergen | Product/variant/selected option allergen output |
| Product price is nonnegative, effective period valid, and non-overlapping | CHECK amount/window; unique `(variant,version,currency)`; exclusion constraint on `(variant,currency,tstzrange)` if available, otherwise serialized transaction | Current/historical price lookup |
| BranchProduct and BranchProductVariant are not duplicated or mis-scoped | Unique `(branch_id,product_id)`; composite FKs for parent+branch+product+variant | Branch catalog and variant restriction lookup |
| Bundle quantity is positive; no self-reference/cycle | Row CHECK and self check; composite FK pins component version/variant to the same component Product; publication-time recursive cycle validation under product/revision lock | Bundle detail/read model |
| Only one current published revision; revision number unique | Unique `(product_id,version_number)`; partial unique current published row (or serialized effective-period check) | Current configuration lookup |
| Product status event and current status change agree | Transactionally update Product and append ProductStatusHistory; FK and append-only access policy | Admin audit history |

Composite constraints may require redundant ownership columns such as `product_id` on child rows. This is intentional only where a composite FK proves same-parent relationships; each duplicate must be maintained atomically and reviewed during schema normalization.

## Cross-row invariants and custom SQL

Ordinary row CHECKs cannot query other rows. They do not by themselves prevent category cycles, bundle cycles, contradictory option rules, invalid default sets, product/version mismatches across separate simple FKs, overlap of effective periods, or “exactly one default” publication rules. Use composite FKs where possible, then serialized transaction/application validation for graph and publication invariants. An exclusion constraint over time ranges is a strong overlap guard but may require the `btree_gist` extension for UUID/equality; verify deployment policy. If unavailable, lock a stable variant/currency key, check the interval, close/insert under serializable or explicit row-lock strategy, and keep a unique/effective window check as backstop.

Partial unique indexes and exclusion constraints often require SQL migration work or a Prisma-version-specific feature. Do not imply that a Prisma model `@@unique` represents a filtered unique index. A generated `tsvector`/expression index and partial predicates also need selected-version validation. Prisma major-version syntax and features move; the repository has no pinned Prisma dependency/schema. Review [Prisma indexes documentation](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes) and the [Prisma August 2026 changelog](https://www.prisma.io/changelog/2026-08-02) against the exact version selected later; no package was installed for this design.

## Query-driven index plan

1. Product public catalog: filter by `publication_status`, stable order key/time and `id`; localized full-text GIN vector; use btree for code/slug. Measure selectivity before adding broad multicolumn indexes.
2. Category listing: `(parent_category_id, category_status, display_order, id)` and association indexes by category/product.
3. Product detail: children keyed by `product_id`, `configuration_version_id`, with deterministic display order and ID/code tie-breakers.
4. Current configuration/prices: `(product_id, version_status, effective_from)` filtered/current lookup; `(product_variant_id,currency_code,effective_from,effective_to)` as access path after plan review.
5. Branch catalog: `(branch_id,catalog_enabled,product_id)` plus bounded available window; variant restriction by `(branch_product_id,catalog_enabled,product_variant_id)`.
6. Allergen and tag filters: `(allergen_id,scope_type,product_id)` / target-specific partial indexes; `(tag_id,product_id)`.
7. Audit history: `(product_id,effective_at DESC,id)`; no index on free-form reason.

Avoid duplicate indexes where a unique index already serves lookup. Do not index every FK automatically without checking read/write patterns. Text search can start with PostgreSQL English/Arabic full-text GIN and add optional `pg_trgm` only after representative accuracy/performance evaluation. Indexes do not replace permission checks or current-state validation.

