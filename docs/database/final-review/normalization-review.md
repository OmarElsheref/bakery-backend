# Normalization review

## First normal form

Relational facts should be atomic by use. Explicit join records are retained for product options, promotion targeting, purchase/receipt lines, stock allocations, recipe ingredients/steps, order lines/options, notification recipients, and typed file associations. Arrays or delimited strings must not encode multiple foreign keys.

Bounded JSONB remains acceptable only for validated configuration snapshots, provider-safe metadata, or variable rule parameters. It does not replace ProductOption rows, event targets, File associations, or searchable owner facts. JSON schemas and size/depth bounds need owner/version review.

## Second normal form

Where an entity has a surrogate UUID key, every non-key field must describe that record. Composite junctions must be unique on their natural relationship key (for example customer/product favorite, collection/product, role/permission, quote/version item order, and consumer/event). A surrogate ID does not replace the required composite unique constraint.

## Third normal form

Keep stable profile, branch, product, unit, supplier, and permission facts in their owner tables. Do not copy mutable labels or current settings into unrelated master rows. Accepted order/quote/recipe/financial facts may keep historical snapshots where later source changes must not rewrite past meaning.

## Justified denormalization and reconciliation

| Field/projection | Authoritative source | Reason retained | Update/reconciliation |
|---|---|---|---|
| Order item/product/address/price snapshot | Catalog, CustomerAddress, accepted Sales quote at confirmation | Reproduce accepted sale after master data changes | Immutable on confirmation; compare totals and report discrepancies, never recalculate history. |
| Quotation terms and feasibility references | Exact CustomRequestVersion/assessment and QuotationVersion | Prove what customer accepted | New version on change; hash checked at acceptance; reconcile conversion uniqueness. |
| Released recipe/BOM/config snapshots | Production RecipeVersion and pinned Catalog configuration | Reproduce planned and actual production | Immutable after release; new version and batch reference for change. |
| Inventory StockBalance | StockMovement/StockMovementEntry ledger | Fast current quantity lookup | Rebuild by item/location/lot/quality grain and compare periodically. |
| Loyalty/gift value balances | Append-only ledger, lots and allocations | Efficient eligibility checks | Recompute, reconcile reservations and reversals; never treat cached total as authority. |
| RatingAggregate/report projections | Approved ProductReviewVersion and source ledgers | Avoid recomputing high-read views | Rebuildable projection; source IDs and query definition version retained. |
| Current-version pointers | Immutable version records | Efficient current published/accepted read | Composite same-parent FK; update transactionally; verify pointed version state. |

## Findings

The designs are broadly normalized by owner and use explicit history/snapshot entities. Remaining risks are grouped source fields, generic JSON configuration, branch/null-scope uniqueness, aggregate update paths, and status fields duplicated with histories. See [findings](findings-and-resolutions.md) and [canonical data dictionary](canonical-data-dictionary.md).
