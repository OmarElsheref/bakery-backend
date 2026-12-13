# Legal Documents and Consent

> **Status: Proposed data model; legal decisions remain open.** No jurisdiction, mandatory acceptance rule, withdrawal right, retention term, or legal text is invented here (OQ-ID-005/OQ-DATA-001).

## Entity: LegalDocument → legal_documents

**Purpose / owner:** Stable identity for a governed document/policy concept, independent of its immutable versions.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Document identity. |
| `document_code` | `documentCode` | `varchar(80)` | NOT NULL UNIQUE | Stable code, e.g. TERMS_OF_SERVICE or PRIVACY_POLICY; catalogue controlled by owner/legal review. |
| `document_kind` | `documentKind` | `text` | NOT NULL | Candidate CONTRACTUAL, PRIVACY_NOTICE, OPTIONAL_CONSENT; category is not a legal conclusion. |
| `document_status` | `documentStatus` | `text` | NOT NULL | ACTIVE or ARCHIVED; check constrained. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Concept creation time. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Archive time; prior versions and consent evidence stay. |

**Keys/constraints:** PK id, unique document_code; check status/timestamp consistency. Archive instead of delete once a version or consent references the document. Index status only for version publication/admin queries if measured.

## Entity: LegalDocumentVersion → legal_document_versions

**Purpose / owner:** Exact language-specific document text displayed to the user. The proposed default is to store the body in the database and hash it, avoiding an unselected external document provider. A future legal/CMS owner may instead use immutable content references plus a content hash.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Exact accepted version key. |
| `legal_document_id` | `legalDocumentId` | `uuid` | NOT NULL FK → legal_documents.id | Stable document concept. |
| `version_label` | `versionLabel` | `varchar(80)` | NOT NULL | Owner-provided human/legal version label. |
| `language_code` | `languageCode` | `varchar(2)` | NOT NULL | en or ar, check constrained; versions are language-specific. |
| `content_body` | `contentBody` | `text` | NOT NULL | Exact body rendered/accepted; if references replace it, reference must be immutable and retrievable. |
| `content_sha256` | `contentSha256` | `bytea` | NOT NULL | Digest computed from the canonical stored body/representation to detect silent content changes. |
| `published_at` | `publishedAt` | `timestamptz` | NULL while draft | Publication instant. |
| `effective_at` | `effectiveAt` | `timestamptz` | NULL until scheduled | Moment it applies, subject to legal review. |
| `superseded_at` | `supersededAt` | `timestamptz` | NULL while current | End of current publication interval; prior text remains immutable. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Draft/version creation time. |

**Keys/actions:** PK id; FK legal_document_id → legal_documents.id ON DELETE RESTRICT. Unique key on legal_document_id, version_label, language_code. Candidate partial unique key on legal_document_id, language_code where superseded_at IS NULL limits one current version per language; custom SQL may be needed. Check effective_at >= published_at when both are set; superseded_at > published_at when set.

**Lifecycle:** Draft is editable only before publication. Once published, body, language, version label, hash, and published/effective facts are immutable; corrections create a new version. Publishing the replacement closes the previous version's interval by setting superseded_at. Any grace/reacceptance policy is outside the schema and needs owner/legal review. A publication transaction updates the version interval and any required reacceptance notice atomically.

**Indexes:** legal_document_id, language_code, effective_at for current-version lookup; a partial current-version unique index above. No full-text search index without a confirmed legal content query.

**Sensitivity/trace:** Legal document text is business/legal content, not account secret; protect integrity and retain versions. FR-ID-001, FR-ID-007, OQ-ID-005, OQ-DATA-001.

## Entity: UserConsent → user_consents

**Purpose / owner:** Append-only evidence of one user's decision for one purpose and exact document version. It is an event history, not a mutable boolean on users.

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Decision-event ID. |
| `user_id` | `userId` | `uuid` | NOT NULL FK → users.id | Subject whose decision is recorded. |
| `legal_document_version_id` | `legalDocumentVersionId` | `uuid` | NOT NULL FK → legal_document_versions.id | Exact version/language shown. |
| `consent_purpose` | `consentPurpose` | `text` | NOT NULL | Controlled purpose such as TERMS_ACCEPTANCE, PRIVACY_ACKNOWLEDGEMENT, or MARKETING; not a legal classification until reviewed. |
| `decision` | `decision` | `text` | NOT NULL | Candidate ACCEPTED, DECLINED, GRANTED, WITHDRAWN. Allowed decisions depend on purpose and counsel review. |
| `occurred_at` | `occurredAt` | `timestamptz` | NOT NULL; DB default proposed | User decision instant. |
| `language_code` | `languageCode` | `varchar(2)` | NOT NULL | en/ar locale captured with the rendered version. |
| `capture_method` | `captureMethod` | `text` | NOT NULL | Controlled channel/method such as registration-web or admin-recorded; avoid free-form request data. |
| `request_id` | `requestId` | `uuid` | NULL | Correlation to current server-generated request ID, if available; not an idempotency key. |

**Keys/actions:** PK id; user and version FKs use ON DELETE RESTRICT. There is deliberately no uniqueness on user/version/purpose/decision: repeated acknowledgments may be evidence of distinct events. Use an approved idempotency key in the acceptance transaction if request replay must not add duplicates.

**Constraints/indexes:** Check language is en/ar; check candidate purpose/decision combinations only after legal policy is approved. Index user_id, consent_purpose, occurred_at descending for current-state derivation/evidence and legal_document_version_id, occurred_at for version impact. Append-only runtime privileges; no ordinary update/delete. Withdrawal is a new event; it never erases the prior grant/acceptance.

**Contractual acceptance vs optional consent:** Required Terms/Privacy acceptance captured by the design-derived registration flow (FR-ID-001) must not be conflated with optional marketing/privacy preferences. Whether privacy acknowledgment is contractual, whether withdrawal applies, which version must be accepted, and what changes require reacceptance are legal/product decisions (OQ-ID-005). Do not implement a single accepted-terms boolean or infer consent from account use.

**Sensitivity/trace:** Legal and personal evidence; limit access to minimum staff roles, preserve language/version, and do not capture IP/browser details by default. FR-ID-001/007, FR-CUS-004, NFR-SEC-004, NFR-LOG-002, OQ-ID-005, OQ-DATA-001, OQ-AUD-001.

## References and trade-offs

Storing canonical document bodies gives acceptance evidence a self-contained version but increases database storage and requires reviewed legal publishing access. Immutable external references save DB space but create object-store availability, integrity, and retention dependencies. A hash is required in either approach. No retention duration or jurisdiction-specific rule is selected.
