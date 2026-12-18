# Custom request attachments

CustomRequestAttachment (custom_request_attachments) is a typed join to centralized File that can attach evidence either to one CustomRequestVersion or to one CustomRequestMessage: UUID PK; custom_request_version_id uuid NULL; custom_request_message_id uuid NULL; file_id uuid NOT NULL; purpose code; attached_by_user_id uuid; attached_at timestamptz; removal_at timestamptz; removal_reason code. A CHECK requires exactly one of the two owner FKs to be non-NULL. Both owner FKs and the File FK use RESTRICT. Unique owner/file/purpose constraints prevent accidental duplicate association. File access is through the attachment owner's authorization check; a File ID is never itself a bearer URL.

The two nullable FKs are typed alternatives, not a generic polymorphic reference. A later physical schema review must ensure uniqueness and any same-request ownership invariant can be enforced safely. Attachment ownership and visibility follow the referenced brief version or message, including the distinction between customer-visible messages and internal notes.

Recommended initial allow-list is a small set of raster image MIME/signature pairs needed for cake references; exact extensions, byte limits, dimensions, and count need owner/security approval. Uploaded bytes remain QUARANTINED until signature validation and malware scan reach a clean terminal result. Never trust filename or client MIME. Private files are served via an authorized, short-lived access decision; no public object URL is stored in content.

The source suggests a 90-day retention period after request closure. It is explicitly **unapproved** pending legal/business review, OQ-CUSTOM-004 and OQ-DATA-001. Legal hold and conversion to an order may extend retention. Redaction/removal records evidence while object deletion is handled only by the File owner after references, hold, and retention are checked. No upload, storage adapter, scanner, or deletion job is implemented.

**Trace:** FR-CUSTOM-002 PROPOSED; FR-ENG-003 PROPOSED; OQ-CUSTOM-004, OQ-DATA-001, NFR-MEDIA-001 OPEN.
