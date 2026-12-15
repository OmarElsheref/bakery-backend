# Product Configuration Versioning and Publication

> **Status: Proposed immutable published revisions.** Proposed Cart/Order snapshot references are documented in [Phase 4.8](../cart-orders-pricing/order-snapshots.md).

## ProductConfigurationVersion

`ProductConfigurationVersion` (`product_configuration_versions`) is a product-owned revision that groups version-bound option mappings, custom fields, rules, variant-defining selections, fixed bundle components, scoped allergen assessments, and variant prices. Proposed columns: `id uuid PK`; `product_id uuid NOT NULL`; `version_number integer NOT NULL`; `version_status text NOT NULL` candidate `DRAFT|PUBLISHED|SUPERSEDED|RETIRED`; `effective_from timestamptz NULL`; `effective_to timestamptz NULL`; `created_by_user_id`, `published_by_user_id` nullable FKs to `users`; optional `supersedes_version_id uuid`; `change_summary text NULL`; `created_at`, `updated_at`, `published_at` timestamps; and optimistic `revision integer NOT NULL DEFAULT 1`. Unique `(product_id, version_number)` and `(product_id,id)`; one draft/editing policy must be chosen (candidate partial unique on one DRAFT per product). FKs use `RESTRICT`; published rows are immutable.

Product editorial copy and stable identity live on Product, not duplicated in every configuration revision. Display-critical option labels are snapshotted or overridden in versioned mapping rows so old configurations keep the terms customers saw. The exact snapshot of reused OptionGroup/OptionValue definitions must be chosen before implementation: either copied bilingual labels on mapping rows at draft creation or immutable shared-definition revisions. Updating a global reusable label must never change a published customer view retroactively.

## Lifecycle and effective dates

An authorized editor creates or copies a DRAFT. Edits increment a revision/lock token. A publish transaction verifies expected revision, validates all child references/cardinality/defaults/rules/variants/bundle graph/allergen scope and exact price coverage, closes the old active version at `T`, sets the new version's half-open effective window `[T,∞)`, synchronizes price windows, moves status, and writes a product status/history audit fact. Only one current published version per Product is allowed. Concurrent publishers use optimistic compare-and-swap on revision and a product-level lock; losers reload and rebase rather than silently overwrite.

A PUBLISHED version is never edited. Corrections create a new draft/revision. SUPERSEDED/RETIRED rows remain for historical trace; do not delete. Version-time lookup uses UTC instants. This model must be reconciled with scheduled prices and future-dated publication; if independent configuration and pricing schedules are needed, split their effective timeline explicitly before deployment.

## Atomic publication validation

At minimum, the publishing transaction ensures: product is not archived; category and media prerequisites pass owner policy; one default active variant exists; every sellable variant has exactly one effective price per supported currency; variant-defining groups and values are valid and not charged a second time; required/default selections satisfy bounds and rules; rule graph is satisfiable; custom fields have typed limits; bundle relationships are acyclic; allergen assertions target rows in this version; and branch policy does not conflict. Validation must be repeated in the transaction, not trusted from an earlier admin preview. Database FKs/checks enforce row-local facts; cross-row/business invariants require application validation plus locking/unique/exclusion constraints.

## Historical use

Proposed Phase 4.8 Cart/Order records retain product ID, configuration-version ID, variant/SKU identity, exact quote values, currency, selected values and human-readable snapshots, quantity, and accepted timestamps. They must not rely on the catalog's current mutable display. This phase defines no Cart/Order tables and does not decide OQ-SALES-002 price freshness or retention. Configuration revision is a reference and evidence, not a replacement for order snapshots.

**Trace:** FR-CAT-004/005/008/009; BR-PRC-002/003/004/005/007/008; WF-004; SCR-009; OQ-CAT-001..003, OQ-SALES-002.

