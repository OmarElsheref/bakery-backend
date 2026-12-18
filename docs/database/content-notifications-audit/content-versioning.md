# Content page versioning

ContentPageVersion (content_page_versions) holds a numbered draft or immutable published configuration for one ContentPage. Proposed fields: UUID PK; content_page_id uuid NOT NULL; version_number integer NOT NULL; state text NOT NULL; bilingual body/SEO text nullable by page type; sections_config jsonb NOT NULL DEFAULT []; created/published actor UUIDs; created_at, published_at, scheduled_at, and superseded_at timestamptz; optional optimistic row_version integer.

Constraints: unique (content_page_id, version_number); positive version number; published_at required for published state; scheduled time cannot precede creation; bounded JSON size/depth and typed section schema validated before publication. Composite unique (content_page_id,id) supports the page's same-parent current-version FK. Actor and parent FKs use RESTRICT. Draft edits use optimistic version comparison; once published, content and section configuration are immutable.

Publication history is an append-only ContentPublication operation record linking page and exact version. Editing a published page creates a draft. Rollback copies the chosen historical configuration into a new version and publishes it as a new operation; it never edits old content or rewrites history. Preview authorization is separate from public visibility. Scheduled versions use a timezone-qualified effective instant and a single deterministic lock/publication operation. Overlapping schedules must be rejected or explicitly ordered; simultaneous publishers cannot both become current.

This is content publication versioning, not legal document versioning. Terms and Privacy use Identity's existing versioned legal-document owner. Optional human approval is an unresolved extension; no generic approval table or workflow is introduced.

**Trace:** FR-CONT-001 PROPOSED; SCR-007 DESIGN_DERIVED; OQ-ADM-001, OQ-AUD-001, OQ-OPS-001/002 OPEN.
