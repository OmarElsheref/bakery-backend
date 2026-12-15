# Illustrative Prisma Model Shapes

> **Documentation snippets only.** Prisma is not installed/configured as the database layer here. No `schema.prisma` exists or is created; Prisma validation was not run. Snippets omit generator/datasource, some reciprocal fields and external owner model definitions and are not a complete schema. Pin Prisma/PostgreSQL versions first.

```prisma
// Illustrative fragment — do not copy into executable project schema.
model Cart {
  id                String   @id @db.Uuid
  customerProfileId String   @map("customer_profile_id") @db.Uuid
  branchId          String   @map("branch_id") @db.Uuid
  status            String   @default("ACTIVE")
  version           BigInt   @default(1)
  lastActivityAt    DateTime @map("last_activity_at") @db.Timestamptz(6)
  expiresAt         DateTime? @map("expires_at") @db.Timestamptz(6)
  createdAt         DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt         DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)
  items             CartItem[]

  @@index([customerProfileId, status, lastActivityAt(sort: Desc)], map: "ix_carts_owner_status_activity")
  @@index([status, expiresAt], map: "ix_carts_status_expiry")
  @@map("carts")
}

model CartItem {
  id                       String   @id @db.Uuid
  cartId                   String   @map("cart_id") @db.Uuid
  productVariantId         String   @map("product_variant_id") @db.Uuid
  configurationVersionId   String?  @map("configuration_version_id") @db.Uuid
  quantity                 Int
  configurationFingerprint Bytes   @map("configuration_fingerprint")
  rowVersion               BigInt   @default(1) @map("row_version")
  cart                     Cart     @relation(fields: [cartId], references: [id], onDelete: Restrict)
  options                  CartItemOption[]

  @@index([cartId, id], map: "ix_cart_items_cart_id")
  @@map("cart_items")
}

model CartItemOption {
  id                    String   @id @db.Uuid
  cartItemId            String   @map("cart_item_id") @db.Uuid
  configurationVersionId String @map("configuration_version_id") @db.Uuid
  optionGroupId         String   @map("option_group_id") @db.Uuid
  optionValueId         String   @map("option_value_id") @db.Uuid
  selectedQuantity      Int      @default(1) @map("selected_quantity")
  customerText          String?  @map("customer_text")
  cartItem              CartItem @relation(fields: [cartItemId], references: [id], onDelete: Cascade)

  @@unique([cartItemId, optionValueId], map: "uq_cart_item_options_item_value")
  @@map("cart_item_options")
}
```

```prisma
// Selected immutable quote/order fragments; external relations are abbreviated.
model PriceQuote {
  id              String   @id @db.Uuid
  customerProfileId String @map("customer_profile_id") @db.Uuid
  cartId          String   @map("cart_id") @db.Uuid
  branchId        String   @map("branch_id") @db.Uuid
  cartVersion     BigInt   @map("cart_version")
  currencyCode    String   @map("currency_code") @db.VarChar(3)
  total           Decimal  @db.Decimal(24, 6)
  expiresAt       DateTime @map("expires_at") @db.Timestamptz(6)
  items           PriceQuoteItem[]
  components      PriceQuoteComponent[]

  @@index([cartId, cartVersion], map: "ix_price_quotes_cart_version")
  @@index([expiresAt], map: "ix_price_quotes_expiry")
  @@map("price_quotes")
}

model PriceQuoteItem {
  id            String   @id @db.Uuid
  priceQuoteId  String   @map("price_quote_id") @db.Uuid
  lineNumber    Int      @map("line_number")
  quantity      Int
  finalAmount   Decimal  @map("final_amount") @db.Decimal(24, 6)
  currencyCode  String   @map("currency_code") @db.VarChar(3)
  priceQuote    PriceQuote @relation(fields: [priceQuoteId], references: [id], onDelete: Restrict)

  @@unique([priceQuoteId, lineNumber], map: "uq_price_quote_items_line")
  @@map("price_quote_items")
}

model Order {
  id                String   @id @db.Uuid
  customerProfileId String   @map("customer_profile_id") @db.Uuid
  branchId          String   @map("branch_id") @db.Uuid
  checkoutSessionId String?  @unique @map("checkout_session_id") @db.Uuid
  publicOrderNumber String   @unique @map("public_order_number")
  commercialStatus  String   @map("commercial_status")
  currencyCode      String   @map("currency_code") @db.VarChar(3)
  createdAt         DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  items             OrderItem[]

  @@index([customerProfileId, createdAt(sort: Desc)], map: "ix_orders_customer_history")
  @@index([branchId, commercialStatus, createdAt], map: "ix_orders_branch_queue")
  @@map("orders")
}
```

### Compatibility notes

- Partial unique active-cart index and several CHECK/cross-row invariants need custom SQL migrations; Prisma `@@unique` cannot encode a predicate.
- `Decimal` maps to PostgreSQL `numeric`, but `(24,6)` above is illustrative and unapproved. Use exact decimal application arithmetic.
- JSONB is limited to bounded versioned metadata, not core relations or request bodies.
- Optimistic concurrency uses explicit version and conditional update; row-level locks/isolation require application transaction design and database verification.
- UUIDv7 generation must be selected at app or database after minimum PostgreSQL version is pinned; PostgreSQL native `uuidv7()` requires PostgreSQL 18+. Do not assume Prisma support from an unpinned version.
- Relation behavior and partial/check constraints must be validated against the chosen Prisma version. No schema validation claim is made.
