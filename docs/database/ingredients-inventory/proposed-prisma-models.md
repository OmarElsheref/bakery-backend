# Illustrative Prisma Models

> **Documentation fragments only, not an executable schema and not validated.** The repository has no Prisma dependency/schema. The fragment below uses Prisma ORM 7-style schema syntax only. It omits generator/datasource, actor fields and several back-relations; the real Phase 4.4 ProductVariant model must supply the corresponding relation.

~~~prisma
model UnitOfMeasure {
  id             String      @id @default(uuid()) @db.Uuid
  unitCode       String      @unique(map: "unit_of_measures_code_uq") @map("unit_code") @db.VarChar(32)
  dimension      String      @db.VarChar(24)
  quantityScale  Int         @map("quantity_scale") @db.SmallInt
  isActive       Boolean     @default(true) @map("is_active")
  ingredients    Ingredient[]
  inventoryItems InventoryItem[]

  @@map("unit_of_measures")
}

model Ingredient {
  id          String        @id @default(uuid()) @db.Uuid
  code        String        @unique(map: "ingredients_code_uq") @map("ingredient_code") @db.VarChar(64)
  categoryId  String        @map("category_id") @db.Uuid
  baseUnitId  String        @map("base_unit_id") @db.Uuid
  nameEn      String        @map("name_en") @db.VarChar(180)
  nameAr      String?       @map("name_ar") @db.VarChar(180)
  baseUnit    UnitOfMeasure @relation(fields: [baseUnitId], references: [id], onDelete: Restrict)
  item        InventoryItem? @relation("IngredientInventoryItem")

  @@map("ingredients")
}

model InventoryItem {
  id               String        @id @default(uuid()) @db.Uuid
  itemCode         String        @unique(map: "inventory_items_code_uq") @map("item_code") @db.VarChar(80)
  itemType         String        @map("item_type") @db.VarChar(24)
  ingredientId     String?       @unique(map: "inventory_items_ingredient_uq") @map("ingredient_id") @db.Uuid
  productVariantId String?       @unique(map: "inventory_items_variant_uq") @map("product_variant_id") @db.Uuid
  baseUnitId       String        @map("base_unit_id") @db.Uuid
  trackingPolicy   String        @map("tracking_policy") @db.VarChar(24)
  expiryPolicy     String        @map("expiry_policy") @db.VarChar(24)
  status           String        @db.VarChar(24)
  baseUnit         UnitOfMeasure @relation(fields: [baseUnitId], references: [id], onDelete: Restrict)
  ingredient       Ingredient?   @relation("IngredientInventoryItem", fields: [ingredientId], references: [id], onDelete: Restrict)
  // Add the explicit ProductVariant relation when composing with the Phase 4.4 model.
  balances         StockBalance[]

  @@map("inventory_items")
}

model StockBalance {
  id                 String        @id @default(uuid()) @db.Uuid
  inventoryItemId    String        @map("inventory_item_id") @db.Uuid
  stockLocationId    String        @map("stock_location_id") @db.Uuid
  inventoryLotId     String?       @map("inventory_lot_id") @db.Uuid
  qualityState       String        @map("quality_state") @db.VarChar(24)
  onHandBaseQuantity Decimal       @default(0) @map("on_hand_base_quantity") @db.Decimal(24, 9)
  reservedBaseQuantity Decimal     @default(0) @map("reserved_base_quantity") @db.Decimal(24, 9)
  rowVersion         BigInt        @default(0) @map("row_version")
  updatedAt         DateTime      @updatedAt @map("updated_at") @db.Timestamptz(6)
  inventoryItem     InventoryItem @relation(fields: [inventoryItemId], references: [id], onDelete: Restrict)

  @@index([stockLocationId, inventoryItemId, qualityState], map: "stock_balances_location_item_state_ix")
  @@map("stock_balances")
}

model StockMovement {
  id                 String   @id @default(uuid()) @db.Uuid
  inventoryOperationId String @unique @map("inventory_operation_id") @db.Uuid
  movementType       String   @map("movement_type") @db.VarChar(32)
  postedAt           DateTime @map("posting_at") @db.Timestamptz(6)
  @@map("stock_movements")
}
~~~

### Express in reviewed SQL/custom migration, not assumed Prisma syntax

- Exactly-one InventoryItem source discriminator/CHECK and composite cross-table equality between Ingredient.base_unit_id and InventoryItem.base_unit_id.
- Row CHECKs for nonnegative quantities, reserved <= on-hand, compatible dimensions, valid date and range.
- NULLS NOT DISTINCT balance uniqueness or equivalent null/non-null partial unique indexes.
- Partial uniqueness for active policy/alert, and exclusion/range constraint for overlapping conversion periods.
- Immutable posted movement trigger/privileges, composite same-branch/location/lot FKs where Prisma cannot express the invariant.
- Atomic balance update and row-lock query inside the same transaction.

Prisma 7 partialIndexes is a Preview feature; it is not a substitute for checking the exact SQL. As of 2026-12-14 Prisma 8 is an RC and has a different contract/migration model. Pin a supported GA version first. This fragment has not been run through prisma validate, generated, or compared to PostgreSQL. Source: [Prisma 7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes), [Prisma release status](https://www.prisma.io/docs/orm/release-status).
