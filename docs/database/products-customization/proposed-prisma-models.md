# Illustrative Prisma Model Fragments

> **Documentation examples only.** These fragments are incomplete and were not compiled or validated by Prisma. Do not copy them into `prisma/schema.prisma`. PostgreSQL, Prisma, provider configuration, and migration tooling are not configured in this repository.

The snippets use the Prisma ORM 7 style for naming, mapped fields, native types, foreign keys, relation direction, exact decimal type, and basic unique/index definitions. `uuid(7)` is the Phase 4.1 UUIDv7 candidate, not an accepted project-wide generator. As checked on 2026-12-13, Prisma 7 is the current GA line; Prisma 8 is a release candidate and may still change. The project pins neither line, so these examples are not version-validated. See the [Prisma release status](https://www.prisma.io/docs/orm/release-status) and [Prisma 7 index documentation](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes).

```prisma
model Category {
  id               String     @id @default(uuid(7)) @db.Uuid
  categoryCode    String     @unique(map: "categories_category_code_uq") @map("category_code") @db.VarChar(64)
  slug            String     @unique(map: "categories_slug_uq") @db.VarChar(180)
  parentCategoryId String?    @map("parent_category_id") @db.Uuid
  nameEn          String     @map("name_en") @db.VarChar(140)
  nameAr          String?    @map("name_ar") @db.VarChar(140)
  displayOrder    Int        @default(0) @map("display_order")
  categoryStatus  String     @map("category_status")
  createdAt       DateTime   @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime   @map("updated_at") @db.Timestamptz(6)
  parent          Category?  @relation("CategoryTree", fields: [parentCategoryId], references: [id], onDelete: Restrict)
  children        Category[] @relation("CategoryTree")
  products        ProductCategory[]

  @@index([parentCategoryId, categoryStatus, displayOrder, id], map: "categories_parent_status_order_idx")
  @@map("categories")
}

model Product {
  id                String             @id @default(uuid(7)) @db.Uuid
  productCode       String             @unique(map: "products_product_code_uq") @map("product_code") @db.VarChar(64)
  slug              String             @unique(map: "products_slug_uq") @db.VarChar(180)
  nameEn            String             @map("name_en") @db.VarChar(180)
  nameAr            String?            @map("name_ar") @db.VarChar(180)
  productType       String             @map("product_type")
  publicationStatus String             @map("publication_status")
  createdAt         DateTime           @map("created_at") @db.Timestamptz(6)
  updatedAt         DateTime           @map("updated_at") @db.Timestamptz(6)
  categories        ProductCategory[]
  variants          ProductVariant[]
  versions          ProductConfigurationVersion[]

  @@map("products")
}

model ProductCategory {
  id           String   @id @default(uuid(7)) @db.Uuid
  productId    String   @map("product_id") @db.Uuid
  categoryId   String   @map("category_id") @db.Uuid
  isPrimary    Boolean  @default(false) @map("is_primary")
  displayOrder Int      @default(0) @map("display_order")
  product      Product  @relation(fields: [productId], references: [id], onDelete: Restrict)
  category     Category @relation(fields: [categoryId], references: [id], onDelete: Restrict)

  @@unique([productId, categoryId], map: "product_categories_product_category_uq")
  @@index([categoryId, productId], map: "product_categories_category_product_idx")
  @@map("product_categories")
}

model ProductVariant {
  id             String   @id @default(uuid(7)) @db.Uuid
  productId      String   @map("product_id") @db.Uuid
  sku            String   @db.VarChar(80)
  combinationKey String   @map("combination_key") @db.VarChar(64)
  isDefault      Boolean  @default(false) @map("is_default")
  status         String
  product        Product  @relation(fields: [productId], references: [id], onDelete: Restrict)
  prices         ProductPriceHistory[]

  @@unique([productId, sku], map: "product_variants_product_sku_uq")
  @@unique([productId, combinationKey], map: "product_variants_product_combination_uq")
  @@map("product_variants")
}

model ProductConfigurationVersion {
  id            String   @id @default(uuid(7)) @db.Uuid
  productId     String   @map("product_id") @db.Uuid
  versionNumber Int      @map("version_number")
  versionStatus String   @map("version_status")
  effectiveFrom DateTime? @map("effective_from") @db.Timestamptz(6)
  effectiveTo   DateTime? @map("effective_to") @db.Timestamptz(6)
  product       Product  @relation(fields: [productId], references: [id], onDelete: Restrict)
  prices        ProductPriceHistory[]

  @@unique([productId, versionNumber], map: "product_configuration_versions_product_number_uq")
  @@unique([productId, id], map: "product_configuration_versions_product_id_uq")
  @@map("product_configuration_versions")
}

model ProductPriceHistory {
  id                     String                      @id @default(uuid(7)) @db.Uuid
  productId              String                      @map("product_id") @db.Uuid
  productVariantId       String                      @map("product_variant_id") @db.Uuid
  configurationVersionId String                      @map("configuration_version_id") @db.Uuid
  currencyCode           String                      @map("currency_code") @db.Char(3)
  amount                 Decimal                     @db.Decimal(19, 4)
  effectiveFrom          DateTime                    @map("effective_from") @db.Timestamptz(6)
  effectiveTo            DateTime?                   @map("effective_to") @db.Timestamptz(6)
  variant                ProductVariant              @relation(fields: [productVariantId], references: [id], onDelete: Restrict)
  configurationVersion  ProductConfigurationVersion @relation(fields: [configurationVersionId], references: [id], onDelete: Restrict)

  @@unique([productVariantId, configurationVersionId, currencyCode], map: "product_price_history_variant_version_currency_uq")
  @@index([productVariantId, currencyCode, effectiveFrom], map: "product_price_history_lookup_idx")
  @@map("product_price_history")
}
```

These fragments omit actor relations, redundant composite owner fields, most entities, all checks, and every partial/exclusion/search index. Prisma 7 supports partial indexes behind its `partialIndexes` Preview feature; Prisma 8's August 2026 release-candidate notes describe native expression/partial index authoring, but the feature/API status can change before GA. SQL CHECK constraints, range exclusion constraints, generated full-text vectors, and some composite scope constraints may need reviewed SQL migrations. Prisma's schema DSL is not a substitute for documenting PostgreSQL invariants. Validate the combined model against the selected Prisma and PostgreSQL versions before implementation. No executable schema, migration, or database instance was created here.

