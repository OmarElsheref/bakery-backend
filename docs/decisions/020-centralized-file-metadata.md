# ADR 020: Centralized file metadata and private access

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** File identity/version metadata, typed attachments, scan/access state, and lifecycle
- **Supersedes:** None

## Context

Earlier designs carry file pointers in ProductMedia, SupplierDocument, PurchaseOrderAttachment, and OrderDocument, but there is no implemented storage service or shared File entity. New custom, review, support, and content use cases would otherwise repeat storage key/MIME/size/checksum/security fields. Retention and allowed files remain open under OQ-CUSTOM-004 and OQ-DATA-001.

## Proposed decision

1. Propose one centralized File identity and immutable FileVersion metadata, plus FileVariant and FileScanResult. Store no bytes and select no storage provider.
2. Each domain uses typed attachment association with real FK to File; do not use owner_type/owner_id polymorphic attachment rows.
3. FileVersion carries opaque storage reference, detected MIME, size, digest, and generation. Never store presigned URLs or treat a UUID as authorization.
4. New content is quarantined until exact-version scanning is clean; public exposure additionally requires domain publication and permission.
5. File access is represented by restricted AuditEvent; do not add separate FileAccessEvent.
6. Existing specialized file metadata semantics remain with their domain. A future schema phase reconciles duplicate physical pointer fields to FileVersion without silently rewriting accepted earlier designs.
7. Deletion is reference/hold/retention checked and owner-controlled; storage delete must reconcile independently.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| Repeat storage fields in each attachment table | Creates incompatible validation and retention rules. |
| One generic polymorphic attachment table | Cannot enforce owner FK or reliable cascade restrictions. |
| Public object keys as access control | Leaks private files and bypasses resource ownership. |

## Consequences and gates

Storage provider, encryption/key management, type/size limits, malware scanning, legal hold, earlier-phase migration strategy, and retention require owner/security/legal review. No upload/storage/scanner integration or executable schema is implemented.

## Related

- [File management](../database/content-notifications-audit/file-management-schema.md)
- [File security](../database/content-notifications-audit/file-security-and-lifecycle.md)
- [Retention](../database/content-notifications-audit/file-access-and-retention.md)
