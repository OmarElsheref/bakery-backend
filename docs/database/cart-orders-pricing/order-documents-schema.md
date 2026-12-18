# Order Documents

`OrderDocument` (`order_documents`) is an access-controlled commercial association to centralized `File` metadata, not a blob table. Fields: order FK, optional order item/return, typed document kind (`CONFIRMATION`, `COMMERCIAL_SUMMARY`, `CUSTOMER_ATTACHMENT`, `RETURN_EVIDENCE`, `APPROVED_FINANCIAL_REFERENCE` candidates), required `file_id` FK, owner/customer reference, created actor/time, visibility, retention class and optional integrity hash. FileVersion owns the opaque storage reference, detected MIME, byte size, and digest. Signed URLs and storage credentials are generated outside the database and expire.

A commercial summary is not automatically a compliant tax invoice. Finance owns invoice identity/numbering, tax content, signing and legal retention. Customer-uploaded image references and return evidence require malware/content controls in Media and purpose/retention. Customer may access only documents for owned orders; branch staff require order permission. Do not allow guessable path or UUID alone to authorize downloads.

Use RESTRICT for order relation. Media cleanup must preserve referenced evidence until approved retention expiry. Index `(order_id, document_kind, created_at)`; avoid duplicate metadata already owned by Media. Trace FR-FIN-002/004, FR-SALES-005, NFR-SEC-001/004, OQ-FIN-002, OQ-CUSTOM-004, OQ-DATA-001.
