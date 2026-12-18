# Content publication lifecycle

ContentPublication (content_publications) records an operation against one exact page/version: UUID PK; page/version FKs; operation SCHEDULE, PUBLISH, UNPUBLISH, ARCHIVE, or ROLLBACK_PUBLISH; status; effective UTC time; optional timezone name; actor; idempotency_key_id reference where shared; reason; created/applied timestamps. Unique source operation prevents duplicate scheduled releases. Page/version mismatch is blocked with composite FK or transactional check.

## Proposed workflow

1. Create/edit a draft while checking optimistic version.
2. Preview through a private, authorized route and bypass public cache.
3. Validate language, section schema, target existence/publication, file scan/public status, and effective interval.
4. Under a page-level lock, create the publication operation and set the current version/state atomically; append audit/outbox intent in that transaction.
5. After commit, invalidate affected content cache by page/branch/placement version. Cache eviction is recoverable and idempotent; the database remains authority.
6. Unpublish by appending an operation and changing the active pointer/state, retaining versions/history.
7. Roll back by copying an old configuration to a new draft/version and publishing that new version.

Public browsing reads only currently published rows and approved referenced objects. ContentPublication is retained as operation evidence; it is not an approval workflow. No generic content approval queue is included. For scheduled overlap, use one active publication per page/effective interval and serialize schedule execution. Policy for overlapping schedules and actor approval remains open.

**Trace:** FR-CONT-001 PROPOSED; BR-AUD-001 PROPOSED; OQ-ADM-001, OQ-AUD-001/002, OQ-OPS-001/002 OPEN.
