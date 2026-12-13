# Catalog Search, Filtering, and Indexing

> **Status: Proposed PostgreSQL-first read strategy.** No extension or external search service is assumed installed.

## Source facts and derived values

Product stores stable code, slug, localized names/descriptions, type, and publication state. Category association and localized category data support category filters. ProductTag supports editorial filters; allergen assessments and configured options support carefully defined filters. BranchProduct/window supports catalog offering only. Product starting price is derived from current eligible variant prices for currency/branch and is not stored on Product. “New” may be derived from publication time or explicitly managed by Content/Marketing; “Recommended” is editorial; “Best Seller” must come from approved Sales/Analytics calculation or clearly marked editorial choice, never an unqualified sales statistic on Product. Reviews own rating/count. Inventory owns stock and actual availability. `Eggless` is not authoritative safety/allergen evidence.

## Index families

- Unique btree on Product `product_code`, `slug`; variant `(product_id, sku)`; category `code`/slug; reusable codes.
- Btree on `ProductCategory(category_id, product_id)` and unique `(product_id, category_id)`, plus one-primary-per-product partial unique index.
- Branch catalog query index on `(branch_id, catalog_enabled, product_id)` and effective window fields as query plans require.
- Version/status/effective timestamp indexes for current published configuration and effective price lookups; avoid indiscriminate compound indexes before real query shapes exist.
- Bilingual full-text expression or maintained vector using explicit English and Arabic text-search configurations, indexed with GIN for token search. Search index generation and refresh must be in the owning Catalog read/write boundary.

PostgreSQL includes an Arabic text-search configuration/dictionary (`arabic_stem`) in current documentation. That enables a starting implementation but does not promise quality for Egyptian dialect, spelling variants, diacritics, Alef forms, transliteration, or product-specific names. Test a curated Arabic/English corpus with native speakers before selecting stemming, normalization, ranking, synonyms, and fallback behavior. [PostgreSQL text search configuration](https://www.postgresql.org/docs/18/textsearch-psql.html) and [GIN text-search indexes](https://www.postgresql.org/docs/18/textsearch-indexes.html).

Optional `pg_trgm` can support substring/typo similarity with GIN or GiST, but requires the extension to be installed and operationally approved. It is a candidate extension only; btree/full-text does not cover all `%LIKE%` patterns. See [PostgreSQL 18 pg_trgm](https://www.postgresql.org/docs/18/pgtrgm.html). Do not add Elasticsearch without measured need and a documented synchronization model.

## Filters and sorts

Filter by publication/current version, category, Product type/customizable configuration, branch offering, price range in one explicit currency, curated tags, and availability only when the external owner supplies a defined freshness contract. Eggless filter requires an owner-reviewed structured dietary classification and completeness semantics; a tag or absent allergen row is insufficient. Price sorting computes from eligible prices; document whether it sorts by starting price and what happens when a currency is absent. “Newest” sorts publication instant with stable ID tie-breaker; “recommended” needs editorial rank; “best selling” needs Sales-owned projection. Pagination requires stable deterministic ordering and a tie-breaker to avoid duplicates during concurrent catalog edits.

Searchability of Arabic should include normalization policy, e.g. optional alef/diacritic normalization, but preserve original display text. Never rewrite stored names solely to improve matching. No personal data or customer searches are indexed as product data.

**Trace:** FR-CAT-001/002/003/007; BR-ORG-002; SCR-007/008/009; OQ-CAT-002, OQ-ORG-002, OQ-SALES-002.

