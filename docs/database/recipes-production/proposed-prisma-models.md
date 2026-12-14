# Illustrative Prisma Model Fragments

> Documentation examples only. This excerpt is incomplete by design: external `InventoryItem`, `Branch`, `User`, Catalog, Sales, Employee, movement and quality models are omitted. It is not a complete `schema.prisma`, was not run through `prisma validate`, and must not be copied into an executable schema. Prisma is not installed/configured in this project. Pin a supported GA version before implementation.

The fragments show singular PascalCase models, camelCase fields, explicit physical mappings, PostgreSQL UUID/Decimal/timestamptz, restrictive FKs, compound uniqueness and query indexes. Cross-model relations to external domains must be completed in the owning schema and migration plan.

```prisma
model Recipe {
  id          String          @id @default(uuid()) @db.Uuid
  recipeCode  String          @unique(map: "recipes_code_uq") @map("recipe_code") @db.VarChar(64)
  nameEn      String          @map("name_en") @db.VarChar(180)
  nameAr      String?         @map("name_ar") @db.VarChar(180)
  status      String          @db.VarChar(24)
  versionRows RecipeVersion[]
  createdAt   DateTime        @default(now()) @map("created_at") @db.Timestamptz(6)

  @@map("recipes")
}

model RecipeVersion {
  id            String              @id @default(uuid()) @db.Uuid
  recipeId      String              @map("recipe_id") @db.Uuid
  versionNumber Int                 @map("version_number")
  status        String              @db.VarChar(24)
  effectiveFrom DateTime            @map("effective_from") @db.Timestamptz(6)
  effectiveTo   DateTime?           @map("effective_to") @db.Timestamptz(6)
  recipe        Recipe              @relation(fields: [recipeId], references: [id], onDelete: Restrict)
  ingredients   RecipeIngredient[]
  outputs       RecipeOutput[]
  batches       ProductionBatch[]

  @@unique([recipeId, versionNumber], map: "recipe_versions_recipe_no_uq")
  @@index([status, effectiveFrom], map: "recipe_versions_status_effective_ix")
  @@map("recipe_versions")
}

model RecipeIngredient {
  id              String        @id @default(uuid()) @db.Uuid
  recipeVersionId String        @map("recipe_version_id") @db.Uuid
  inventoryItemId String        @map("inventory_item_id") @db.Uuid
  quantity        Decimal       @db.Decimal(24, 9)
  unitId          String        @map("unit_id") @db.Uuid
  version         RecipeVersion @relation(fields: [recipeVersionId], references: [id], onDelete: Restrict)
  // InventoryItem and UnitOfMeasure relations are defined by their owning modules.

  @@index([inventoryItemId, recipeVersionId], map: "recipe_ingredients_item_version_ix")
  @@map("recipe_ingredients")
}

model RecipeOutput {
  id              String        @id @default(uuid()) @db.Uuid
  recipeVersionId String        @map("recipe_version_id") @db.Uuid
  inventoryItemId String        @map("inventory_item_id") @db.Uuid
  lineNumber      Int           @map("line_number")
  expectedQty     Decimal       @map("expected_quantity") @db.Decimal(24, 9)
  unitId          String        @map("unit_id") @db.Uuid
  isPrimary       Boolean       @default(false) @map("is_primary")
  version         RecipeVersion @relation(fields: [recipeVersionId], references: [id], onDelete: Restrict)

  @@unique([recipeVersionId, lineNumber], map: "recipe_outputs_version_line_uq")
  @@index([inventoryItemId, recipeVersionId], map: "recipe_outputs_item_version_ix")
  @@map("recipe_outputs")
}

model ProductionBatch {
  id              String        @id @default(uuid()) @db.Uuid
  batchNumber     String        @unique(map: "production_batches_number_uq") @map("batch_number") @db.VarChar(64)
  orderItemId     String        @map("production_order_item_id") @db.Uuid
  recipeVersionId String        @map("recipe_version_id") @db.Uuid
  recipeVersion   RecipeVersion @relation(fields: [recipeVersionId], references: [id], onDelete: Restrict)
  status          String        @db.VarChar(24)
  createdAt       DateTime      @default(now()) @map("created_at") @db.Timestamptz(6)

  @@index([orderItemId, createdAt], map: "production_batches_item_created_ix")
  @@map("production_batches")
}
```

Prisma `Decimal` must remain exact; do not convert quantities/costs to JS binary float. Client UUID generation behavior depends on the pinned Prisma/database version. Range exclusion constraints, partial indexes, complex CHECKs, row locks, recursive cycle checks and conditional authorization may require reviewed custom SQL/transactions beyond schema attributes. Validate referential actions and compound target keys against the final complete schema. No Prisma CLI or database is present, so validation is explicitly not claimed. Trace database standards and ADR 002.
