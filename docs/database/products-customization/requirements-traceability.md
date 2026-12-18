# Phase 4.4 Requirements Traceability

> Existing source classifications are preserved. Design recommendations and illustrations do not change APPROVED/PROPOSED/TBD status in business registers.

## Product/catalog requirements

| Source ID | Existing classification | Design response |
| --- | --- | --- |
| FR-CAT-001 | DESIGN_DERIVED | Category/product listing, search, filters and pagination map to Product, Category, ProductCategory, tags and BranchProduct, with price/stock/availability boundaries explicit. |
| FR-CAT-002 | DESIGN_DERIVED | Product card metadata comes from Product/ProductMedia/Tag; price is derived from eligible variants; ratings and actual availability belong to Reviews/Inventory/Production/Fulfillment. |
| FR-CAT-003 | DESIGN_DERIVED | Details/media/preparation estimate map to Product/ProductMedia/Variant; rating remains Reviews-owned. |
| FR-CAT-004 | DESIGN_DERIVED | Dynamic size/filling/add-ons/inscription map to versioned group/value mappings, variants, price adjustments, and typed ProductCustomField. |
| FR-CAT-005 | DESIGN_DERIVED | Catalog price inputs are exact/versioned and server-authoritative; Sales owns quote and order snapshot. No pricing engine is implemented. |
| FR-CAT-006 | PROPOSED | Admin-managed media, categories, tags, and publication are represented as proposed catalog records; authorization workflow remains future application scope. |
| FR-CAT-007 | PROPOSED | Product identity is shared across branches; BranchProduct models offering; centralized price is a proposal while branch price OQ remains open. |
| FR-CAT-008 | TBD | Cardinality, compatibility, pricing basis and snapshots remain unresolved; data model is explicitly provisional. |
| FR-CAT-009 | DESIGN_DERIVED | Example inscription limit is per-product configurable; no global 32-character rule is assumed. |

## Business rules, workflow, screens, and existing decisions

| Source ID | Existing classification | Design response |
| --- | --- | --- |
| BR-PRC-001 | PROPOSED | Backend is authoritative; the proposed [Phase 4.8 Sales quote](../cart-orders-pricing/pricing-architecture.md) validates current configuration and ignores client totals. |
| BR-PRC-002 | PROPOSED | Configured value membership is version/product/group scoped and server validated. |
| BR-PRC-003 | PROPOSED | Required/min/max rules are normalized; required derives from `min_selections > 0`. |
| BR-PRC-004 | PROPOSED | Adjustment resolution references one immutable published configuration version. |
| BR-PRC-005 | PROPOSED | Sales later snapshots accepted price, options, product labels and order terms. |
| BR-PRC-006 | PROPOSED | Decimal precision and currency scale remain open; no floating-point arithmetic. |
| BR-PRC-007 | TBD | Candidate PER_UNIT/PER_SELECTION/PER_LINE meanings are documented; no basis is approved. |
| BR-PRC-008 | DESIGN_DERIVED | Cake sizes/prices/options/32-character example are fixtures only, not seed data. |
| BR-PRC-009 | PROPOSED | No branch price override. If approved later, define explicit effective-dated precedence and order snapshot. |
| BR-ORG-002 | PROPOSED | Shared product definition and branch-scoped offer are represented; branch inventory stays separate. |
| WF-004 | DESIGN_DERIVED | Customer selections are validated against current configuration; price quote is a future server operation. |
| SCR-007 | DESIGN_DERIVED | Categories, curated gift boxes, seasonal/editorial badges and branch-selected listing are mapped; content/recommendation and best-seller calculation remain external. |
| SCR-008 | DESIGN_DERIVED | Search/filter/sort/card data have persistence/indexing guidance; review counts, actual stock and favorite actions are not catalog-owned. |
| SCR-009 | DESIGN_DERIVED | Versioned options, variant choices, add-ons, custom text, prep estimate and price inputs are represented; customer-submitted values remain future Cart/Order data. |
| DEC-001..007 | APPROVED | Business brand, single-business/multiple-branch topology, customer/admin scope, guest browse/authenticated shopping, full inventory direction, and cash/online payment direction are preserved; downstream policies remain with their owning phases. |
| DEC-008, DEC-009, DEC-010 | APPROVED | Available screen set and bilingual API/URI version contract are preserved. |

## Open question trace

| OQ | Status | Design consequence |
| --- | --- | --- |
| OQ-CAT-001 | OPEN | Pricing basis is only an explicit proposal; PER_ORDER omitted from Catalog. |
| OQ-CAT-002 | OPEN | Min/max, repeated quantity, dependency and disabled-value semantics require owner decision. |
| OQ-CAT-003 | OPEN | 32-character reference limit is not global; Unicode user-perceived length policy is recommended. |
| OQ-ORG-002 | OPEN | Central price used provisionally; no branch override table. |
| OQ-SALES-001 | OPEN | No maximum order quantity or catalog quantity control is invented. |
| OQ-SALES-002 | OPEN | Current-version/price revalidation is recommended; cart expiry/conflict UX is not decided. |
| OQ-PROD-001 | OPEN | READY_MADE/MADE_TO_ORDER/HYBRID fields are candidates only; actual stock/capacity/lead time is external. |
| OQ-DATA-001 / OQ-AUD-001/002 | OPEN | Retention, audit access, reason fields and anonymization remain policy decisions. |

## Relevant non-functional and audit trace

| Source ID | Existing classification | Design response |
| --- | --- | --- |
| NFR-SEC-001 / NFR-SEC-003 | PROPOSED | Catalog administration, publication, price changes, and branch-scoped writes require future least-privilege permission checks; operational branch membership alone is not permission. |
| NFR-SEC-004 | PROPOSED | Minimize admin notes and sensitive custom responses; retention/correction/deletion and privacy access policies need owner review. |
| NFR-DATA-001 / NFR-DATA-002 | PROPOSED | Composite ownership FKs, unique/check constraints, immutable price/config revisions, and future order snapshots preserve integrity and history. |
| NFR-PERF-001 / NFR-PERF-002 | PROPOSED | Bounded catalog pages, query-driven indexes, deterministic pagination, search measurements, and search/media timeouts are planned concerns, not measured SLOs. |
| NFR-TX-001 / NFR-TEST-001 | PROPOSED | Publication, price changes, primary media, and branch offering require atomic/concurrency tests once PostgreSQL integration is designed. |
| NFR-LOG-001 / NFR-LOG-002; BR-AUD-001 | APPROVED / PROPOSED | Existing request logging contract remains; business history is separate and sensitive catalog actions should retain safe actor/action/target/branch/time/reason evidence. |
| NFR-LOC-001 | APPROVED | Bilingual product labels and existing `LocalizedMessage` API contract are preserved; this schema introduces no API response shape. |
| NFR-MEDIA-001 | PROPOSED | Metadata-only references; future upload/storage boundary must validate bytes/type/size, scanning, access, and retention. |

The source files `business-requirements.md`, `functional-requirements.md`, `business-rules.md`, `business-workflows.md`, `screen-requirements-mapping.md`, and `open-questions.md` were inspected. No standalone Phase 3.2 decision document was found; this phase therefore records no extra approvals from that missing artifact.



## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.