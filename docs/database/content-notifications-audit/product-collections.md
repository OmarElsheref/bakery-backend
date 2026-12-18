# Product collections

## Collection

Collection (collections) is a curated or bounded dynamic grouping owned by Content Management. Fields: UUID PK; unique collection_code; bilingual name/description; optional cover_file_id; collection_type (CURATED or DYNAMIC); publication state; bounded validated rule_config jsonb only for dynamic type; display order; start/end UTC instants; actor/time/archive. CURATED requires membership rows; DYNAMIC requires an allowed schema and no manually authoritative membership. No prices, stock quantities, availability decisions, or duplicate catalog products are stored.

## CollectionProduct

CollectionProduct (collection_products) is a curated many-to-many join: UUID PK or composite PK (collection_id, product_id); both UUID FKs NOT NULL; display_order integer; optional effective dates. Unique collection/product and collection/display_order for active static content. Collection and Catalog Product FKs use RESTRICT. Remove membership by ending/archiving association, not deleting historic page-version snapshots.

Dynamic rules can include only bounded Catalog-owned fields/operators (category, published flag, tags where approved); no raw SQL/JSONPath execution. At render, current Catalog publication and branch availability are queried. An unavailable product is omitted; the collection's merchandising order remains deterministic. A page version that needs historic display pins its collection/rule version or publication reference, not a mutable list. Collection effective dates are independent from promotion or product dates.

**Trace:** FR-CONT-001 and FR-CAT-006 PROPOSED; FR-MKT-001 DESIGN_DERIVED for curated display; SCR-007; OQ-CAT-001..003, OQ-MKT-001, OQ-ORG-004 OPEN.
