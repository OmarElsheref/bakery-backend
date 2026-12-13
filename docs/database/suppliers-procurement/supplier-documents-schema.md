# Supplier Documents

> **Status: Proposed metadata model.** No object storage, upload, scanning, signing, or legal document workflow is implemented.

## SupplierDocument (`supplier_documents`)

Each row is one submitted document version associated with a Supplier. Suggested fields: `id uuid PK`; `supplier_id uuid NOT NULL`; optional `supersedes_document_id uuid`; `document_type text NOT NULL` (candidate identity evidence, tax record, commercial record, certificate, other); `storage_reference varchar(512) NOT NULL` (opaque object key, not URL/credential); `original_filename varchar(255) NOT NULL` (display value, never filesystem path); `mime_type varchar(100) NOT NULL`; `file_size_bytes bigint NOT NULL`; optional `content_sha256 char(64)`; `issue_date date NULL`; `expiry_date date NULL`; `verification_status text NOT NULL DEFAULT PENDING`; `reviewed_by_user_id uuid NULL`; `reviewed_at timestamptz NULL`; optional restricted review note; `uploaded_by_user_id uuid NULL`; `created_at timestamptz NOT NULL DEFAULT now()`; `archived_at timestamptz NULL`.

Candidate verification states are `PENDING`, `VERIFIED`, `REJECTED`, `EXPIRED`, `WITHDRAWN`; controlled by a check. A unique supplier/type/hash may prevent duplicate content but is not a legal identity rule. `expiry_date >= issue_date` when both are present; file size must be positive and below an owner-approved maximum; verification state and reviewer/time must be consistent. Supplier, user, and superseded-document FKs use RESTRICT. Index `(supplier_id,document_type,verification_status,expiry_date)` for authorized compliance queues. A document's replacement creates a new row and supersedes the old; never overwrite bytes/metadata of an already reviewed version.

Access is private, permission-scoped and audited; use short-lived authorization to a future storage boundary. Validate actual content signature, allowlisted type, archive/decompression limits and malware scan before acceptance. Do not trust filename or client MIME. Database holds metadata/reference only, not Base64 or document binaries. Storage provider, encryption, access logs, retention, legal hold, deletion and expiry alerts need owner/security review. The candidate document catalogue must not imply that any particular legal record is mandatory.

**Trace:** FR-PROC-001; NFR-SEC-003/004, NFR-MEDIA-001; BR-AUD-001; OQ-PROC-001, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.

