# File security and lifecycle

Proposed lifecycle: UPLOAD_INTENT → QUARANTINED → SCANNING → CLEAN_PRIVATE or REJECTED; approved public media may become PUBLIC after a separate authorized domain publication; archive/deletion follows retention and hold checks. Any replacement creates a new FileVersion and a new scan result. Failed or unknown scan blocks public exposure.

Enforce byte limits, allow-listed extensions plus server-detected MIME/signature, image decode limits, pixel/dimension bounds, and safe filename normalization. Reject path traversal, SVG/script content unless a separately reviewed sanitizer exists, archives or active content unless explicitly required. Scan before content can be downloaded by another user or published. Do not reveal storage keys, scanner findings, or other customer's files.

Authorization checks the current domain attachment, owning customer or scoped staff permission, purpose, file classification, scan/publication state, and legal/retention restrictions on each request. Use short-lived server-authorized download responses; never treat a raw File UUID or storage URL as authorization. Upload/finalization/scanning/provider adapters are out of scope.

Quarantine, malware scan, and retention automation are design requirements only. Provider choice, encryption/key management, size/type limits, and deletion SLA remain open; no scanner/storage integration is present.

**Trace:** FR-CUSTOM-002 PROPOSED, FR-CAT-006 PROPOSED, NFR-MEDIA-001, NFR-SEC-001..005; OQ-CUSTOM-004, OQ-DATA-001, OQ-OPS-002 OPEN.
