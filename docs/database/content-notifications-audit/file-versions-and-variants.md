# File versions and variants

## FileVersion

FileVersion fields: UUID PK; file_id uuid NOT NULL; version_number integer; opaque storage_reference varchar(512); storage_generation/reference; detected_mime_type varchar(120); size_bytes bigint; sha256 bytea; original_filename_safe varchar(255) nullable; uploaded_at; finalized_at; created_by_user_id. Unique file/version and optional unique object-generation reference. CHECK size > 0 and digest length. Once finalized, bytes metadata is immutable; replace with new version. Exact storage provider and encryption are not selected.

## FileVariant

FileVariant records a derived rendition: UUID, file_version_id, variant_code (thumbnail, display, download profile), opaque storage reference, MIME, dimensions, size, checksum, generation state, created_at. Unique source-version/profile. Variants are never a new original and cannot bypass source authorization or visibility.

## FileScanResult

FileScanResult stores scanner/engine version, scan type, file_version_id, outcome (PENDING/CLEAN/REJECTED/ERROR), signature-set version, started/completed times, safe finding code, and operation key. Multiple attempts may exist; the newest valid result for the current scanner policy governs access. Do not retain malware samples or raw scanner output by default. A clean result applies only to exact bytes/digest.

**Trace:** NFR-MEDIA-001, NFR-SEC-001..005; OQ-CUSTOM-004, OQ-DATA-001, OQ-OPS-002 OPEN.
