# Centralized file metadata

File is the proposed canonical logical record for stored binary metadata; it does not store bytes or select a provider. Fields: UUID PK; purpose/classification code; access scope; publication state; uploaded_by_user_id uuid nullable; current_version_id nullable; created_at/updated_at/archived_at; optional deletion_requested_at. Object locations remain in immutable FileVersion rows as opaque provider-neutral references. Do not store presigned URLs.

File has many immutable FileVersion rows. Typed domain association records point to File: ProductMedia, SupplierDocument, PurchaseOrderAttachment, OrderDocument, CustomRequestAttachment, ReviewAttachment, SupportAttachment, Banner, Collection, ProofOfDelivery, and privacy export metadata. Each domain retains its own media/document/evidence meaning. Avoid a generic attachment owner_type/owner_id because it cannot enforce referential integrity.

The Phase 4.12 consolidated proposal assigns shared binary metadata (opaque storage reference, detected MIME, size, digest, and scan state) to File/FileVersion. ProductMedia retains media role/alt text/order; SupplierDocument retains document type/issue/verification context; PO/Order/fulfillment associations retain commercial/evidence meaning. Earlier conceptual fields are reconciled to File/FileVersion references in the canonical schema proposal; no runtime service or migration exists.

File reference FKs use RESTRICT. Deletion requires no live typed references, retention eligibility, no legal hold, authorization, and an owner-recorded operation. Public access requires explicit public eligibility and clean scan state. File metadata itself may be sensitive even when bytes are not.

**Trace:** FR-CUSTOM-002 PROPOSED, FR-CAT-006 PROPOSED, FR-PROC-001/002 PROPOSED, NFR-MEDIA-001; OQ-CUSTOM-004, OQ-DATA-001, OQ-AUD-001 OPEN.
