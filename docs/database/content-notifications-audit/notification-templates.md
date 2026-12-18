# Notification templates and immutable versions

NotificationTemplate is a stable key scoped to purpose, channel, and language. Fields: UUID, unique template_key/purpose/channel/language tuple, active_version_id nullable, status, created/updated actor/time, archived_at. Channel candidates are IN_APP, EMAIL, SMS, PUSH. Language is en/ar, matching the project's bilingual response contract.

NotificationTemplateVersion stores version_number, subject, body, typed allowed-variable registry, state, created/published actor and timestamps, checksum, and supersedes_version_id. Unique template/version; content is immutable once published. Validate variables against the event registry before publication. Missing required variable blocks rendering; optional variable may use an explicit safe fallback. Escape untrusted values, sanitize permitted rich text, reject code/expression execution, unsafe HTML, include directives, and user-controlled template functions.

Notification snapshots the exact template version used, so later edits do not change delivered content. Use recipient language resolved from Identity User unless a supported per-recipient override was explicitly captured. Subject/body snapshots are minimized, access-controlled, and retention-bound; do not log rendered personal content.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-ENG-003 PROPOSED; OQ-ENG-002, OQ-ID-005, OQ-DATA-001 OPEN.
