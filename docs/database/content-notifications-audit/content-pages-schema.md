# Content pages schema

## ContentPage

ContentPage is the stable identity of a public or internal page. Proposed table content_pages, model ContentPage.

| Field | Proposed PostgreSQL type | Rule |
|---|---|---|
| id | uuid | PK; UUIDv7 candidate |
| page_key | varchar(100) | NOT NULL, unique stable key |
| display_name_en / display_name_ar | varchar(200) | NOT NULL candidates; both languages required for public publication |
| page_type | text | NOT NULL, bounded registry: HOME, ABOUT, CONTACT, FAQ, LANDING_PAGE, INFORMATIONAL |
| publication_state | text | NOT NULL; derived/guarded state, not arbitrary client input |
| current_published_version_id | uuid | NULL until first publication; composite FK to a version of this page |
| created_by_user_id / updated_by_user_id | uuid | nullable actor references to Identity User, RESTRICT |
| created_at / updated_at / archived_at | timestamptz | UTC instants; archive is controlled |

Page keys remain reserved after archival. An active HOME key can be unique if one-home-page policy is approved; otherwise home composition is page-version scoped. The current-version pointer must target a PUBLISHED immutable version belonging to the same page. Publication and pointer change occur atomically while locking the page; pinned snapshots are not edited in place.

ContentPageVersion is specified in [content versioning](content-versioning.md). Bilingual display content is distinct from User language preference and notification localization. Legal terms and privacy text reuse Phase 4.2 LegalDocument/LegalDocumentVersion and UserConsent; do not publish a competing legal source here.

**Relationships:** one page has many versions and publication records; one optional current version belongs to exactly one page. FKs use RESTRICT; archival rather than cascade deletion preserves publication evidence. Public queries filter to published and non-archived records. Draft preview requires permission and must not leak through public endpoints or caches.

**Trace:** FR-CONT-001 PROPOSED, SCR-007 DESIGN_DERIVED, FR-ID-007 TBD, OQ-ID-005 and OQ-ADM-001 OPEN.
