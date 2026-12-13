# Illustrative Prisma Model Fragments

> **Documentation examples only.** Prisma is not installed/configured here. These fragments omit required project configuration and several models, are not validated, and must not be copied into schema.prisma or used to create a migration.

## IDs and physical mappings

The fragments illustrate Prisma ORM v7-style client-generated UUIDv7 and explicit snake_case mapping. Prisma-side uuid(7) generation is not a PostgreSQL DEFAULT; a raw SQL writer would need to provide its own identifier. A PostgreSQL-side uuidv7() default instead requires PostgreSQL 18 or later. Choose one authority and pin exact versions before schema work.

```prisma
// Illustrative fragment only; deliberately incomplete.
model User {
  id                   String           @id @default(uuid(7)) @db.Uuid
  accountStatus        String           @map("account_status") @db.VarChar(32)
  preferredLanguage   String           @map("preferred_language") @db.VarChar(2)
  authorizationVersion Int             @default(1) @map("authorization_version")
  identifiers          UserIdentifier[]
  credential           UserCredential?
  sessions             UserSession[]
  roleAssignments      UserRoleAssignment[]

  @@map("users")
}

model UserIdentifier {
  id               String   @id @default(uuid(7)) @db.Uuid
  userId           String   @map("user_id") @db.Uuid
  identifierKind   String   @map("identifier_kind") @db.VarChar(16)
  canonicalValue   String   @map("canonical_value") @db.Text
  loginEnabled     Boolean  @default(false) @map("login_enabled")
  isPrimary        Boolean  @default(false) @map("is_primary")
  verificationState String  @map("verification_state") @db.VarChar(24)
  verifiedAt       DateTime? @map("verified_at") @db.Timestamptz(3)
  retiredAt        DateTime? @map("retired_at") @db.Timestamptz(3)
  user             User     @relation(fields: [userId], references: [id], onDelete: Restrict)

  @@index([userId, identifierKind, retiredAt], map: "ix_user_identifiers_user_kind_retired")
  @@map("user_identifiers")
}

model UserCredential {
  id                String   @id @default(uuid(7)) @db.Uuid
  userId            String   @unique(map: "uq_user_credentials_user_id") @map("user_id") @db.Uuid
  passwordHash      String   @map("password_hash") @db.Text
  credentialVersion Int      @default(1) @map("credential_version")
  passwordChangedAt DateTime @map("password_changed_at") @db.Timestamptz(3)
  user              User     @relation(fields: [userId], references: [id], onDelete: Restrict)

  @@map("user_credentials")
}

model UserSession {
  id              String        @id @default(uuid(7)) @db.Uuid
  userId          String        @map("user_id") @db.Uuid
  sessionStatus   String        @map("session_status") @db.VarChar(16)
  idleExpiresAt   DateTime      @map("idle_expires_at") @db.Timestamptz(3)
  absoluteExpiresAt DateTime    @map("absolute_expires_at") @db.Timestamptz(3)
  user            User          @relation(fields: [userId], references: [id], onDelete: Restrict)
  refreshTokens   RefreshToken[]

  @@index([userId, sessionStatus])
  @@map("user_sessions")
}

model RefreshToken {
  id            String         @id @default(uuid(7)) @db.Uuid
  sessionId     String         @map("session_id") @db.Uuid
  parentTokenId String?        @map("parent_token_id") @db.Uuid
  tokenHash     Bytes          @unique(map: "uq_refresh_tokens_hash") @map("token_hash") @db.ByteA
  tokenStatus   String         @map("token_status") @db.VarChar(16)
  issuedAt      DateTime       @map("issued_at") @db.Timestamptz(3)
  expiresAt     DateTime       @map("expires_at") @db.Timestamptz(3)
  session       UserSession    @relation(fields: [sessionId], references: [id], onDelete: Restrict)
  parent        RefreshToken?  @relation("RefreshTokenChain", fields: [parentTokenId], references: [id], onDelete: Restrict)
  replacements  RefreshToken[] @relation("RefreshTokenChain")

  @@index([sessionId, issuedAt])
  @@map("refresh_tokens")
}

model LegalDocumentVersion {
  id                String   @id @default(uuid(7)) @db.Uuid
  legalDocumentId   String   @map("legal_document_id") @db.Uuid
  versionLabel      String   @map("version_label") @db.VarChar(80)
  languageCode      String   @map("language_code") @db.VarChar(2)
  contentBody       String   @map("content_body") @db.Text
  contentSha256     Bytes    @map("content_sha256") @db.ByteA
  legalDocument     LegalDocument @relation(fields: [legalDocumentId], references: [id], onDelete: Restrict)

  @@unique([legalDocumentId, versionLabel, languageCode], map: "uq_legal_doc_version_language")
  @@map("legal_document_versions")
}

model LegalDocument {
  id       String                 @id @default(uuid(7)) @db.Uuid
  versions LegalDocumentVersion[]

  @@map("legal_documents")
}

model RolePermission {
  id           String     @id @default(uuid(7)) @db.Uuid
  roleId       String     @map("role_id") @db.Uuid
  permissionId String     @map("permission_id") @db.Uuid
  grantStatus  String     @map("grant_status") @db.VarChar(16)
  grantedAt    DateTime   @map("granted_at") @db.Timestamptz(3)
  role         Role       @relation(fields: [roleId], references: [id], onDelete: Restrict)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Restrict)

  @@index([roleId, grantStatus], map: "ix_role_permissions_role_status")
  @@map("role_permissions")
}

model Role {
  id            String           @id @default(uuid(7)) @db.Uuid
  roleCode      String           @unique(map: "uq_roles_code") @map("role_code") @db.VarChar(80)
  scopePolicy   String           @map("scope_policy") @db.VarChar(24)
  roleStatus    String           @map("role_status") @db.VarChar(16)
  permissions   RolePermission[]
  assignments   UserRoleAssignment[]

  @@map("roles")
}

model Permission {
  id             String           @id @default(uuid(7)) @db.Uuid
  permissionCode String           @unique(map: "uq_permissions_code") @map("permission_code") @db.VarChar(160)
  permissionStatus String         @map("permission_status") @db.VarChar(16)
  roleGrants     RolePermission[]

  @@map("permissions")
}

model UserRoleAssignment {
  id                 String   @id @default(uuid(7)) @db.Uuid
  userId             String   @map("user_id") @db.Uuid
  roleId             String   @map("role_id") @db.Uuid
  scopeType          String   @map("scope_type") @db.VarChar(16)
  branchId           String?  @map("branch_id") @db.Uuid
  assignmentStatus   String   @map("assignment_status") @db.VarChar(24)
  user               User     @relation(fields: [userId], references: [id], onDelete: Restrict)
  role               Role     @relation(fields: [roleId], references: [id], onDelete: Restrict)

  @@index([userId, assignmentStatus, scopeType])
  @@map("user_role_assignments")
}
```

This is a set of fragments, not one complete schema: inverse fields, generators/datasource settings, omitted scalar fields, timestamps, relations for other entities, and project-specific generated-client setup are intentionally incomplete. Some exact scalar/native types and Prisma attribute spellings must be checked against the pinned Prisma major before use.

## Custom PostgreSQL constraints that need separate verification

Prisma schema syntax may not express partial unique indexes, every CHECK, or a composite same-session self-FK. Add and maintain them in reviewed custom SQL migrations only in a later authorized phase. Example index intent:

```sql
-- Documentation example only; do not run as a project migration.
CREATE UNIQUE INDEX uq_role_permissions_active_pair
  ON role_permissions (role_id, permission_id)
  WHERE grant_status = 'ACTIVE';

CREATE UNIQUE INDEX uq_user_role_business_active
  ON user_role_assignments (user_id, role_id)
  WHERE scope_type = 'BUSINESS' AND assignment_status = 'ACTIVE';

CREATE UNIQUE INDEX uq_user_role_branch_active
  ON user_role_assignments (user_id, role_id, branch_id)
  WHERE scope_type = 'BRANCH' AND assignment_status = 'ACTIVE';
```

The Branch FK is omitted from the Phase 4.2 illustrative fragment. The proposed Organization-owned Branch model is now documented in [Phase 4.3](../customers-employees-branches/README.md). When assembling a later shared executable schema, add explicit relations from these identity models and Organization-owned models with `ON DELETE RESTRICT`, then validate the combined graph; this documentation does not create those relations in a Prisma file.

## References

- [Prisma ORM v7 UUID schema reference](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference#uuid)
- [Prisma ORM v7 model mapping](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/models)
- [Prisma ORM v7 unsupported database features](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/unsupported-database-features)
- [PostgreSQL partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html)
