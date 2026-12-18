# Proposed Prisma model illustrations

These fragments are documentation examples only. They are intentionally partial, are not placed in prisma/schema.prisma, and were not compiled. The repository has no Prisma dependency, schema, database connection, or pinned Prisma/PostgreSQL major version. Relation names, native types, UUID generation, JSON behavior, and index support must be validated later.

```prisma
model ContentPage {
  id                        String               @id @default(uuid(7)) @db.Uuid
  pageKey                   String               @unique(map: "uq_content_pages_page_key") @map("page_key") @db.VarChar(100)
  pageType                  String               @map("page_type") @db.VarChar(40)
  publicationState          String               @map("publication_state") @db.VarChar(24)
  currentPublishedVersionId String?              @map("current_published_version_id") @db.Uuid
  createdAt                 DateTime             @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt                 DateTime             @updatedAt @map("updated_at") @db.Timestamptz(6)
  versions                  ContentPageVersion[] @relation("PageVersions")

  @@map("content_pages")
}

model ContentPageVersion {
  id             String      @id @default(uuid(7)) @db.Uuid
  contentPageId  String      @map("content_page_id") @db.Uuid
  versionNumber  Int         @map("version_number")
  state          String      @db.VarChar(24)
  sectionsConfig Json        @default("[]") @map("sections_config") @db.JsonB
  scheduledAt    DateTime?   @map("scheduled_at") @db.Timestamptz(6)
  publishedAt    DateTime?   @map("published_at") @db.Timestamptz(6)
  createdAt      DateTime    @default(now()) @map("created_at") @db.Timestamptz(6)
  page           ContentPage @relation("PageVersions", fields: [contentPageId], references: [id], onDelete: Restrict, onUpdate: Restrict)

  @@unique([contentPageId, versionNumber], map: "uq_content_page_versions_number")
  @@unique([contentPageId, id], map: "uq_content_page_versions_parent_id")
  @@index([contentPageId, state, scheduledAt], map: "ix_content_page_versions_schedule")
  @@map("content_page_versions")
}

model QuotationVersion {
  id             String    @id @default(uuid(7)) @db.Uuid
  quotationId    String    @map("quotation_id") @db.Uuid
  versionNumber  Int       @map("version_number")
  currencyCode   String    @map("currency_code") @db.Char(3)
  subtotal       Decimal   @db.Decimal(14, 2)
  discountTotal  Decimal   @map("discount_total") @db.Decimal(14, 2)
  taxTotal       Decimal   @map("tax_total") @db.Decimal(14, 2)
  deliveryAmount Decimal   @map("delivery_amount") @db.Decimal(14, 2)
  totalAmount    Decimal   @map("total_amount") @db.Decimal(14, 2)
  validUntil     DateTime  @map("valid_until") @db.Timestamptz(6)
  issuedAt       DateTime? @map("issued_at") @db.Timestamptz(6)

  @@unique([quotationId, versionNumber], map: "uq_quotation_versions_number")
  @@index([validUntil], map: "ix_quotation_versions_expiry")
  @@map("quotation_versions")
}

model NotificationPreference {
  id          String   @id @default(uuid(7)) @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  purposeCode String   @map("purpose_code") @db.VarChar(40)
  channel     String   @db.VarChar(16)
  enabled     Boolean
  effectiveAt DateTime @map("effective_at") @db.Timestamptz(6)
  consentId   String?  @map("consent_id") @db.Uuid

  @@index([userId, purposeCode, channel, effectiveAt], map: "ix_notification_preferences_history")
  @@map("notification_preferences")
}

model FileVersion {
  id               String    @id @default(uuid(7)) @db.Uuid
  fileId           String    @map("file_id") @db.Uuid
  versionNumber    Int       @map("version_number")
  storageReference String    @map("storage_reference") @db.VarChar(512)
  detectedMimeType String    @map("detected_mime_type") @db.VarChar(120)
  sizeBytes        BigInt    @map("size_bytes")
  sha256           Bytes     @db.ByteA
  finalizedAt      DateTime? @map("finalized_at") @db.Timestamptz(6)
  createdAt        DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)

  @@unique([fileId, versionNumber], map: "uq_file_versions_number")
  @@index([sha256], map: "ix_file_versions_digest")
  @@map("file_versions")
}

model AuditEvent {
  id            String   @id @default(uuid(7)) @db.Uuid
  actorUserId   String?  @map("actor_user_id") @db.Uuid
  actionCode    String   @map("action_code") @db.VarChar(100)
  resourceKind  String   @map("resource_kind") @db.VarChar(80)
  resourceId    String?  @map("resource_id") @db.Uuid
  branchId      String?  @map("branch_id") @db.Uuid
  occurredAt    DateTime @map("occurred_at") @db.Timestamptz(6)
  recordedAt    DateTime @default(now()) @map("recorded_at") @db.Timestamptz(6)
  beforeState   Json?    @map("before_state") @db.JsonB
  afterState    Json?    @map("after_state") @db.JsonB
  correlationId String?  @map("correlation_id") @db.VarChar(100)

  @@index([occurredAt], map: "ix_audit_events_time")
  @@index([resourceKind, resourceId, occurredAt], map: "ix_audit_events_resource")
  @@map("audit_events")
}
```

## Compatibility and database-only invariants

- uuid(7) client generation is only a candidate. Built-in PostgreSQL uuidv7() requires PostgreSQL 18; pin one generation authority and validate the selected Prisma syntax.
- JSONB is suitable only for bounded type-specific config/payload with application schema validation. It is not an excuse to store polymorphic business relations without FKs.
- Partial indexes for one active version/assignment/token, cross-row CHECKs, temporal exclusion, composite same-parent pointers, append-only database roles/triggers, and workflow-state constraints may require custom SQL migration files later.
- Row-level locking, SKIP LOCKED, compare-and-swap, serializable isolation and retry classification belong in documented transactions; they cannot be represented by Prisma model declarations.
- Decimal maps to NUMERIC with explicit currency/rounding; never float. Timestamps use UTC instants; local schedule intent retains IANA timezone as a separate string.
- Referential actions are explicit RESTRICT in examples. Cascading deletion is unsafe for quotes, accepted order references, files, messages, audit, outbox, and financial evidence.
- The complete 57-entity field and relationship proposal is in the [entity dictionary](entity-dictionary.md). These snippets are representative rather than a validated full schema.
