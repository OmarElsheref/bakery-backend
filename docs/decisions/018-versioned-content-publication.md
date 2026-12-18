# ADR 018: Versioned content publication

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** ContentPage versions, scheduled publication, unpublish, and rollback
- **Supersedes:** None

## Context

The home experience needs editable pages, sections, banners, and collections without exposing drafts or changing content already published. Concurrent editors/schedulers can race. Legal Terms/Privacy already have a distinct Identity-owned versioning/consent model. Content approval, schedule overlap, cache invalidation, and administrator workflow remain open under OQ-ADM-001, OQ-AUD-001, and OQ-OPS-001/002.

## Proposed decision

1. Keep stable ContentPage identity separate from ContentPageVersion. Every published version and its section configuration is immutable.
2. A publication operation points to an exact page/version and records schedule, publish, unpublish, archive, or rollback intent/history.
3. Publish under page-level serialization with target/config validation; atomically update the current version and publication record with audit/outbox intent.
4. Editing published content creates a draft. Rollback copies a historical configuration into a new version and publishes it as a new operation.
5. Public reads filter to published page/version and safe, currently valid referenced objects. Private preview is separately authorized and bypasses public cache.
6. Terms/Privacy continue using Identity LegalDocument/LegalDocumentVersion/UserConsent; never create a second legal text source.
7. Content approval workflows are a future extension; this decision does not add generic approvals.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Edit published rows in place | Loses the exact public history and makes rollback unsafe. |
| Treat scheduled_at as the only publication record | Does not preserve actor, operation, cancellation, or rollback evidence. |
| Reuse legal consent versions for all CMS pages | Mixes public editorial content with legal acceptance evidence. |

## Consequences and gates

Page/version pointer integrity, deterministic schedules, bounded typed sections, cache invalidation recovery, and safe target references are required. Owner decisions still govern approval, overlapping schedules, retention, public language completeness, and access permissions. This is documentation only; no CMS or job is implemented.

## Related

- [Phase 4.11 content versioning](../database/content-notifications-audit/content-versioning.md)
- [Publication lifecycle](../database/content-notifications-audit/content-publication.md)
- [ADR 003 Identity/legal consent](003-identity-authorization-schema.md)
