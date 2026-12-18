# Dynamic content sections

ContentSection (content_sections) belongs to one immutable ContentPageVersion; a new draft has its own section rows. Proposed fields: id uuid PK; content_page_version_id uuid NOT NULL; section_type text NOT NULL; display_order integer NOT NULL; title_en/ar varchar(200) NULL; description_en/ar text NULL; enabled boolean NOT NULL DEFAULT true; configuration jsonb NOT NULL; optional typed FKs banner_id, collection_id, category_id, promotion_id; created_at timestamptz.

Supported section codes are a fixed backend registry: HERO_BANNER, CATEGORY_GRID, PRODUCT_CAROUSEL, BEST_SELLERS, NEW_ARRIVALS, FEATURED_COLLECTION, PROMOTION_BANNER, CUSTOM_CREATION_CTA, LOYALTY_BANNER, and RICH_TEXT. No administrator-supplied JavaScript, SQL, template code, or unbounded query is allowed. Configuration uses a schema selected by section type, strict field/array/depth/size bounds, safe URL rules, and server-side validation. Rich text is sanitized to an allow-list before output.

Typed relations keep integrity: a section can use one Banner, Collection, Category, or Promotion reference subject to a type check. Product lists use a Catalog Collection or a bounded Catalog query/read contract rather than arbitrary product IDs hidden in JSON. Marketing remains promotion eligibility owner. Catalog remains product/category and price owner. Branch-aware results are resolved using the request's authorized selected branch and fresh Catalog/Inventory/Fulfillment data; section configuration never promises stock or price.

Unique (content_page_version_id, display_order) provides deterministic order. Disabled sections are omitted. Missing/archived targets are omitted with a safe fallback and surfaced to content administrators; they do not expose unpublished content. A public version's configuration is immutable.

**Trace:** FR-CONT-001 PROPOSED, FR-CAT-001/006 DESIGN_DERIVED/PROPOSED, FR-MKT-001 DESIGN_DERIVED, OQ-CAT-001..003, OQ-MKT-001, OQ-ORG-004 OPEN.
