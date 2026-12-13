# Illustrative Prisma Model Fragments

> **Documentation examples only.** These fragments are incomplete and have not been compiled or validated by Prisma. Do not copy into `prisma/schema.prisma`. The repository has no Prisma dependency, provider configuration, PostgreSQL connection, or migrations.

Examples use the Prisma ORM 7 style documented by Phase 4.1; `uuid(7)` is a UUIDv7 candidate, not an owner-approved project-wide generator. As of 2026-12-13, Prisma 7 is GA and Prisma 8 remains a release candidate. Exact syntax must be checked against a pinned release. Examples intentionally omit Phase 4.2/4.3 external models and represent their IDs as scalar references only.

```prisma
model Supplier {
  id               String         @id @default(uuid(7)) @db.Uuid
  supplierCode     String         @unique(map: "suppliers_supplier_code_uq") @map("supplier_code") @db.VarChar(64)
  displayNameEn    String         @map("display_name_en") @db.VarChar(180)
  displayNameAr    String?        @map("display_name_ar") @db.VarChar(180)
  legalBusinessName String?       @map("legal_business_name") @db.VarChar(240)
  supplierStatus   String         @map("supplier_status")
  createdAt        DateTime       @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt        DateTime       @default(now()) @map("updated_at") @db.Timestamptz(6)
  purchaseOrders   PurchaseOrder[]
  supplierItems    SupplierIngredient[]

  @@map("suppliers")
}

model SupplierIngredient {
  id             String   @id @default(uuid(7)) @db.Uuid
  supplierId     String   @map("supplier_id") @db.Uuid
  ingredientId   String   @map("ingredient_id") @db.Uuid
  purchaseUnitId String   @map("purchase_unit_id") @db.Uuid
  supplierItemCode String @map("supplier_item_code") @db.VarChar(100)
  packagingKey   String   @default("STANDARD") @map("packaging_key") @db.VarChar(80)
  supplier       Supplier @relation(fields: [supplierId], references: [id], onDelete: Restrict)
  prices         SupplierPriceHistory[]

  @@unique([supplierId, supplierItemCode], map: "supplier_ingredients_supplier_item_uq")
  @@unique([supplierId, ingredientId, purchaseUnitId, packagingKey], map: "supplier_ingredients_scope_uq")
  @@map("supplier_ingredients")
}

model SupplierPriceHistory {
  id                  String            @id @default(uuid(7)) @db.Uuid
  supplierIngredientId String           @map("supplier_ingredient_id") @db.Uuid
  unitPrice           Decimal           @map("unit_price") @db.Decimal(19, 6)
  currencyCode        String            @map("currency_code") @db.Char(3)
  effectiveFrom       DateTime?         @map("effective_from") @db.Timestamptz(6)
  effectiveTo         DateTime?         @map("effective_to") @db.Timestamptz(6)
  priceStatus         String            @map("price_status")
  supplierIngredient  SupplierIngredient @relation(fields: [supplierIngredientId], references: [id], onDelete: Restrict)

  @@index([supplierIngredientId, currencyCode, priceStatus, effectiveFrom], map: "supplier_price_history_lookup_idx")
  @@map("supplier_price_history")
}

model PurchaseOrder {
  id                 String         @id @default(uuid(7)) @db.Uuid
  purchaseOrderNumber String        @unique(map: "purchase_orders_number_uq") @map("purchase_order_number") @db.VarChar(48)
  supplierId         String         @map("supplier_id") @db.Uuid
  branchId           String         @map("branch_id") @db.Uuid
  requestingUserId   String         @map("requesting_user_id") @db.Uuid
  lifecycleStatus    String         @map("lifecycle_status")
  rowVersion         Int            @default(1) @map("row_version")
  createdAt          DateTime       @default(now()) @map("created_at") @db.Timestamptz(6)
  supplier           Supplier       @relation(fields: [supplierId], references: [id], onDelete: Restrict)
  revisions          PurchaseOrderRevision[]
  items              PurchaseOrderItem[]

  @@index([branchId, lifecycleStatus, createdAt], map: "purchase_orders_branch_queue_idx")
  @@map("purchase_orders")
}

model PurchaseOrderItem {
  id             String   @id @default(uuid(7)) @db.Uuid
  purchaseOrderId String  @map("purchase_order_id") @db.Uuid
  lineNumber     Int      @map("line_number")
  purchaseOrder  PurchaseOrder @relation(fields: [purchaseOrderId], references: [id], onDelete: Restrict)
  revisionItems  PurchaseOrderRevisionItem[]

  @@unique([purchaseOrderId, lineNumber], map: "purchase_order_items_line_number_uq")
  @@unique([purchaseOrderId, id], map: "purchase_order_items_order_id_uq")
  @@map("purchase_order_items")
}

model PurchaseOrderRevision {
  id                String   @id @default(uuid(7)) @db.Uuid
  purchaseOrderId   String   @map("purchase_order_id") @db.Uuid
  revisionNumber    Int      @map("revision_number")
  revisionStatus    String   @map("revision_status")
  currencyCode      String   @map("currency_code") @db.Char(3)
  subtotal          Decimal  @db.Decimal(22, 6)
  grandTotal        Decimal  @map("grand_total") @db.Decimal(22, 6)
  committedAt       DateTime? @map("committed_at") @db.Timestamptz(6)
  purchaseOrder     PurchaseOrder @relation(fields: [purchaseOrderId], references: [id], onDelete: Restrict)
  items             PurchaseOrderRevisionItem[]

  @@unique([purchaseOrderId, revisionNumber], map: "purchase_order_revisions_number_uq")
  @@unique([purchaseOrderId, id], map: "purchase_order_revisions_order_id_uq")
  @@map("purchase_order_revisions")
}

model PurchaseOrderRevisionItem {
  id                     String   @id @default(uuid(7)) @db.Uuid
  purchaseOrderRevisionId String  @map("purchase_order_revision_id") @db.Uuid
  purchaseOrderItemId    String   @map("purchase_order_item_id") @db.Uuid
  orderedQuantity        Decimal  @map("ordered_quantity") @db.Decimal(24, 9)
  unitPrice              Decimal  @map("unit_price") @db.Decimal(19, 6)
  currencyCode           String   @map("currency_code") @db.Char(3)
  lineTotal              Decimal  @map("line_total") @db.Decimal(22, 6)
  purchaseOrderItem      PurchaseOrderItem @relation(fields: [purchaseOrderItemId], references: [id], onDelete: Restrict)

  @@unique([purchaseOrderRevisionId, purchaseOrderItemId], map: "purchase_order_revision_items_line_uq")
  @@map("purchase_order_revision_items")
}
```

This fragment is deliberately incomplete: it omits composite same-PO FKs, Branch/User/Ingredient/UOM/StockLocation models, approval and receipt relations, most fields, checks, and all partial/exclusion indexes. Prisma scalar relation fields and referenced unique constraints need to be assembled with the full model graph. PostgreSQL range exclusion, cross-row totals, generated inventory posting references, some composite constraints, and version-sensitive partial indexes may require reviewed SQL migrations. Do not claim schema validity until run with the selected Prisma/PostgreSQL versions and inspected generated DDL. No executable schema or migration was made.

