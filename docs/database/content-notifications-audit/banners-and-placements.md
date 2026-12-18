# Banners and placements

## Banner

Banner stores bilingual presentation: UUID PK; unique stable banner_code; title/description/CTA labels in English/Arabic; required file_id uuid for approved image; status; created/updated actor/time; archive time. CTA destination is typed (PRODUCT, CATEGORY, COLLECTION, PROMOTION, CONTENT_PAGE, CUSTOM_CREATION, APPROVED_EXTERNAL_URL) using nullable typed target FKs plus a CHECK requiring exactly the matching target, or an external URL constrained to HTTPS and an approved host list. No open redirect or arbitrary scheme is accepted.

## BannerPlacement

BannerPlacement models the candidate BannerBranch without a separate join entity. Fields: UUID PK; banner_id uuid NOT NULL; placement key; branch_id uuid NULL (NULL means business-wide); priority integer; enabled flag; starts_at, ends_at timestamptz; timezone_name varchar(100) for authoring local schedule; created/updated timestamps. Unique placement/banner/branch/effective identity; range check end > start; index on placement_key, branch_id, enabled, start/end, priority.

Publication requires both the Banner and its destination to be published/eligible. For branch requests, use matching branch placements first and then global fallback. If multiple rows are active, deterministic order is priority then stable ID; configuration should reject ambiguous equal priority where owner policy requires. Schedule is stored/compared as UTC instants, with IANA timezone retained to explain local author intent and DST conversion. No branch targeting grants authorization.

**Security/lifecycle:** only authorized Content staff manage drafts/schedules; public API returns published-safe fields only. Archiving a referenced Banner/target does not cascade; invalid placements are suppressed and surfaced for repair. File access remains governed by [File management](file-management-schema.md).

**Trace:** FR-CONT-001 PROPOSED, FR-CAT-006 PROPOSED, SCR-007 DESIGN_DERIVED, OQ-ORG-004, OQ-ADM-001, OQ-DATA-001 OPEN.
