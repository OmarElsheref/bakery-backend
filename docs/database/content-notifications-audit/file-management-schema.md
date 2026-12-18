# Centralized file metadata

File is the proposed canonical logical record for stored binary metadata; it does not store bytes or select a provider. Fields: UUID PK; purpose/classification code; access scope; publication state; uploaded_by_user_id uuid nullable; current_version_id nullable; created_at/updated_at/archived_at; optional deletion_requested_at. Object locations remain in immutable FileVersion rows as opaque provider-neutral references. Do not store presigned URLs.

File has many immutable FileVersion rows. Typed domain join records point to File: CustomRequestAttachment, ReviewAttachment, SupportAttachment, Banner/Collection cover, and future links from ProductMedia, SupplierDocument, PurchaseOrderAttachment, and OrderDocument after those designs are reconciled. Avoid a generic attachment owner_type/owner_id because it cannot enforce referential integrity.

Earlier phases contain specialized file metadata fields, but no shared File entity/service is implemented. ProductMedia still owns media role/alt text/order; SupplierDocument owns document type/issue/verification context; PO/Order attachments own commercial meaning. A later schema phase must decide how their storage key, MIME, size, and checksum fields map to FileVersion without losing existing design semantics. This document proposes a target boundary; it does not rewrite those schemas.

File reference FKs use RESTRICT. Deletion requires no live typed references, retention eligibility, no legal hold, authorization, and an owner-recorded operation. Public access requires explicit public eligibility and clean scan state. File metadata itself may be sensitive even when bytes are not.

**Trace:** FR-CUSTOM-002 PROPOSED, FR-CAT-006 PROPOSED, FR-PROC-001/002 PROPOSED, NFR-MEDIA-001; OQ-CUSTOM-004, OQ-DATA-001, OQ-AUD-001 OPEN.
