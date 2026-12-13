# Supplier Schema

> **Status: Proposed Supplier record.** Registration, verification, requiredness and approval policy are not legal conclusions and remain owner decisions.

## Supplier (`suppliers`)

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable supplier identity. |
| `supplier_code` | `supplierCode` | `varchar(64)` | NOT NULL UNIQUE | Internal stable code; never reused after archive. |
| `display_name_en`, `display_name_ar` | `displayNameEn`, `displayNameAr` | `varchar(180)` | English NOT NULL; Arabic NULL | Bilingual internal/vendor display name. |
| `legal_business_name` | `legalBusinessName` | `varchar(240)` | NULL | Optional name supplied for commercial records. |
| `registration_country_code` | `registrationCountryCode` | `char(2)` | NULL | ISO 3166-1 alpha-2 jurisdiction when an identifier is supplied. |
| `tax_registration_number` | `taxRegistrationNumber` | `varchar(100)` | NULL | Optional country-provided value; existence/uniqueness policy TBD. |
| `commercial_registration_number` | `commercialRegistrationNumber` | `varchar(100)` | NULL | Optional country-provided value; no registration obligation is implied. |
| `contact_email` | `contactEmail` | `varchar(254)` | NULL | Shared operational mailbox, not User login identity. |
| `contact_phone` | `contactPhone` | `varchar(32)` | NULL | Shared business contact, normalized/validated under approved country policy. |
| `default_payment_terms` | `defaultPaymentTerms` | `varchar(240)` | NULL | Descriptive default only; not a due-date/AP calculation rule. |
| `default_lead_time_days` | `defaultLeadTimeDays` | `integer` | NULL | Estimate in calendar days; actual expected date is revision-specific. |
| `supplier_status` | `supplierStatus` | `text` | NOT NULL | Candidate PENDING_APPROVAL/ACTIVE/SUSPENDED/ARCHIVED. |
| `internal_notes` | `internalNotes` | `text` | NULL | Restricted internal context; no bank credentials or unnecessary personal data. |
| `created_by_user_id`, `updated_by_user_id` | matching camelCase | `uuid` | NULL FKs | Phase 4.2 User attribution. |
| `created_at`, `updated_at` | `createdAt`, `updatedAt` | `timestamptz` | NOT NULL DEFAULT now() | UTC instants; updated_at maintained by owning write path. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Controlled retirement marker. |

Unique normalized `supplier_code`; `ON DELETE RESTRICT` for actor FKs and every purchasing reference. Check nonblank code/name, nonnegative default lead time, valid status, and `archived_at` consistency. Index `(supplier_status,supplier_code)` only if admin search requires it; the unique code index already supports direct lookup. A display-name index should follow measured query needs.

Tax and commercial registration identifiers remain optional text because jurisdiction and legal requirements have not been decided. Do not impose global uniqueness on the raw value: identifiers may be scoped by issuing country/type, formatting and normalization. If a verified identifier becomes a requirement, add a typed issuing-jurisdiction/identifier model with country-aware uniqueness after legal review. Do not store supplier bank account credentials, payment tokens, or personal IDs here.

Supplier code and legal/commercial history remain stable after archival. Suppliers referenced by a PO, price, receipt or return cannot be hard-deleted. Suspension may block new submissions; it does not automatically void a prior supplier commitment or erase receipt obligations. See [lifecycle](supplier-lifecycle-schema.md).

**Trace:** FR-PROC-001/004; WF-008; BR-AUD-001; OQ-PROC-001, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.

