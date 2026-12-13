# ADR 005: Product Customization and Variant Architecture

- **Status:** Proposed for owner review; not accepted.
- **Date:** 2026-12-13
- **Decision owners:** Project/business owner, Catalog, Sales, Finance, Inventory, Production, Organization.
- **Scope:** Phase 4.4 conceptual and proposed logical/physical database design only.

## Context

The product screens describe bilingual shared catalog content, categories, branch selection, variable cake sizes/fillings/add-ons, inscription, displayed price, curated gift boxes, and availability. The repository contains proposed Phase 4.1 database standards, Phase 4.2 unified `User`/scoped authorization, Phase 4.3 `Branch`, and the business requirement/rule/workflow/screen/OQ registers. It does not contain an independent Phase 3.2 decision document, PostgreSQL setup, Prisma schema, or migrations. OQ-CAT-001..003, OQ-ORG-002, OQ-SALES-001/002, OQ-PROD-001, and currency details remain open.

## Proposed decision

1. Model Product as stable bilingual catalog identity; model sellable `ProductVariant` as SKU and future Inventory/Recipe identity. Every published product has one active default variant; simple products have one variant. Optional add-ons do not generate SKU combinations.
2. Separate reusable `OptionGroup`/`OptionValue` definitions from product- and `ProductConfigurationVersion`-specific mappings. Requiredness derives from minimum selections. Store bounded typed option rules, not arbitrary executable expressions.
3. Keep published configurations immutable. Version option mappings, display overrides, custom-field definitions, compatibility rules, variant-defining value mappings, scoped allergen assessments, bundle contents, and variant prices. Publish atomically with validated effective windows.
4. Make variant price history the sole catalog base-price authority. Do not store Product `base_price` or a duplicated starting price; derive a card starting price from eligible variant prices. Use exact decimals and ISO currency codes, with scale/rounding still to be decided.
5. Reuse option values for add-ons and configure explicit proposed pricing basis. Omit per-order fees from Catalog. Variant-defining values have zero ordinary adjustment to prevent double charging.
6. Model branch catalog offering with BranchProduct and optional restricting BranchProductVariant linked to Phase 4.3 Branch. Do not store inventory, production capacity, current opening state, or a complete orderability flag. Do not add branch price overrides while OQ-ORG-002 is open.
7. Consolidate product/variant/option-value allergen information into scoped ProductAllergen assessments. Absence is unassessed; tags are editorial and never safety evidence.
8. Add ProductBundleComponent only to capture fixed curated gift-box composition evidenced by SCR-007; bundle price, substitution, stock reservation and production remain separate policies.

These are proposed database design recommendations, not approved business rules. Existing APPROVED topology/screen/API decisions are preserved; no OQ is closed.

## Alternatives considered

| Alternative | Reason not selected for this proposal |
| --- | --- |
| Put every size/filling/add-on combination in a SKU/variant | Combinatorial growth, unstable inventory identities, and unnecessary variants for optional presentation choices. |
| Store only one Product base price and ad hoc adjustments | Cannot represent independent stock/recipe identity for sizes and creates ambiguous price precedence. |
| Duplicate separate ProductAllergen, VariantAllergen, and OptionAllergen tables | Repeats status/evidence semantics; scoped relation with strict target constraints is more consistent. |
| Put branch stock, orderable, and override price columns on Product | Blends Catalog with Inventory, Production, Organization/Fulfillment, and Sales; creates competing sources of truth. |
| Persist all customization as JSON or executable conditions | Weak referential integrity, difficult indexing/migration, and unsafe/unbounded rule evaluation. |
| Derive “starting price” as stored Product data | Becomes stale when version, branch offer, currency, or variant price changes. |

## Consequences

### Benefits

- A stable SKU can be referenced by future inventory, recipe, order, and production records without generating one identity per customization permutation.
- Versioned configuration and effective price history support deterministic quotes and historical diagnosis.
- Branch catalog enablement cannot be mistaken for stock or orderability, and branch price policy remains open without a premature schema commitment.
- Constraints can reject cross-product option references and duplicate combinations; history and archive preserve referenced records.

### Costs and risks

- Publication requires an atomic, cross-row validator and conflict-safe concurrent editing.
- Partial unique indexes, exclusion constraints, search vectors, and composite ownership FKs need PostgreSQL/Prisma version verification and possibly custom SQL.
- Currency scale, label snapshots, scheduling semantics, variant identity, allergen evidence, branch prices and option rules need owner decisions before implementation.
- A static ProductAllergen model is not a substitute for future ingredient/recipe/substitution and food-safety data.

## Out of scope and review gates

This ADR creates no APIs, application behavior, Prisma schema, SQL, migrations, tables, seed data, media files, inventory, recipes, production, cart/order snapshots, price engine, rule engine, or storage provider. No dependency was installed. Before adoption, review traceability/open decisions, choose PostgreSQL/Prisma versions, confirm UUID strategy and currency/rounding, settle option and branch pricing rules, choose label snapshot mechanism, define allergen evidence ownership, and verify all race-sensitive constraints with PostgreSQL.

## References

- [Phase 4.4 Product and Customization Database Design](../database/products-customization/README.md)
- [Phase 4.1 Database Standards](../database/README.md)
- [Phase 4.2 Identity and Authorization](../database/identity-authorization/README.md)
- [Phase 4.3 Customers, Employees, and Branches](../database/customers-employees-branches/README.md)
- [Single-business architecture (ADR 001)](001-single-business-architecture.md)
- [Source requirements](../business/functional-requirements.md), [business rules](../business/business-rules.md), [workflows](../business/business-workflows.md), [screens](../business/screen-requirements-mapping.md), [open questions](../business/open-questions.md)

