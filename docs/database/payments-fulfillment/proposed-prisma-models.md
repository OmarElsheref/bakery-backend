# Illustrative Prisma model shapes

**Documentation only.** The repository has no Prisma dependency, selected Prisma version, schema.prisma, configured PostgreSQL connection or database schema. The following indented snippets illustrate relation/scalar intent and are not validated or executable. They omit project settings, common audit columns, custom indexes and some inverse relation names. Do not copy them into a live schema.

## Payment obligation and attempt

    model Payment {
      id             String          @id @db.Uuid
      orderId        String          @map("order_id") @db.Uuid
      amount         Decimal         @db.Decimal(18, 2)
      currencyCode   String          @map("currency_code") @db.Char(3)
      status         String
      version        Int             @default(1)
      createdAt      DateTime        @default(now()) @map("created_at") @db.Timestamptz(6)
      attempts       PaymentAttempt[]
      transactions   PaymentTransaction[]
      @@index([orderId, createdAt])
      @@map("payments")
    }

    model PaymentAttempt {
      id                   String      @id @db.Uuid
      paymentId            String      @map("payment_id") @db.Uuid
      providerAccountId    String      @map("provider_account_id") @db.Uuid
      sequence             Int
      operationKind        String      @map("operation_kind")
      requestedAmount      Decimal?    @map("requested_amount") @db.Decimal(18, 2)
      currencyCode         String?     @map("currency_code") @db.Char(3)
      status               String
      providerReference    String?     @map("provider_reference")
      startedAt            DateTime    @default(now()) @map("started_at") @db.Timestamptz(6)
      completedAt          DateTime?   @map("completed_at") @db.Timestamptz(6)
      payment              Payment     @relation(fields: [paymentId], references: [id], onDelete: Restrict)
      @@unique([paymentId, sequence])
      @@index([status, startedAt])
      @@map("payment_attempts")
    }

    model PaymentTransaction {
      id                       String    @id @db.Uuid
      paymentId                String    @map("payment_id") @db.Uuid
      providerAccountId        String    @map("provider_account_id") @db.Uuid
      providerTransactionId    String    @map("provider_transaction_id")
      transactionKind          String    @map("transaction_kind")
      amount                   Decimal   @db.Decimal(18, 2)
      currencyCode             String    @map("currency_code") @db.Char(3)
      occurredAt               DateTime  @map("occurred_at") @db.Timestamptz(6)
      verifiedAt               DateTime  @default(now()) @map("verified_at") @db.Timestamptz(6)
      payment                  Payment   @relation(fields: [paymentId], references: [id], onDelete: Restrict)
      @@unique([providerAccountId, providerTransactionId])
      @@index([currencyCode, occurredAt])
      @@map("payment_transactions")
    }

The 18,2 decimal shown is an example only and is not a decision about currency precision. EGP and all other currency precision/rounding remain OQ-FIN-001.

## Slot reservation

    model FulfillmentSlotReservation {
      id             String   @id @db.Uuid
      slotId         String   @map("slot_id") @db.Uuid
      operationKey   String   @map("operation_key")
      quantity       Decimal  @db.Decimal(12, 3)
      status         String
      expiresAt      DateTime? @map("expires_at") @db.Timestamptz(6)
      createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
      @@unique([operationKey])
      @@index([status, expiresAt])
      @@map("fulfillment_slot_reservations")
    }

Quantity precision/unit is illustrative. Capacity races need a transaction with row locking or conditional updates; the Prisma model cannot express the aggregate limit alone.

## Cash movement

    model CashMovement {
      id             String   @id @db.Uuid
      sessionId      String?  @map("session_id") @db.Uuid
      movementKind   String   @map("movement_kind")
      amount         Decimal  @db.Decimal(18, 2)
      currencyCode   String   @map("currency_code") @db.Char(3)
      operationKey   String   @map("operation_key")
      occurredAt     DateTime @map("occurred_at") @db.Timestamptz(6)
      reasonCode     String?  @map("reason_code")
      @@unique([operationKey])
      @@index([currencyCode, occurredAt])
      @@map("cash_movements")
    }

The actual custody source/destination must use integrity-checked typed references/subtypes rather than an unconstrained table-name/id pair. This compact illustration omits those subtypes.

## Compatibility and implementation gates

- **Partial indexes:** active-session and active-assignment uniqueness may need custom PostgreSQL SQL; Prisma support varies by version and preview features.
- **CHECK constraints:** positive amounts, slot range and allowed endpoint combinations may need SQL migration. Prisma does not model every native check.
- **JSONB:** allowed only for bounded, sanitized, versioned provider metadata; use Json with PostgreSQL JSONB only after version support review.
- **Row locking/isolation:** SELECT FOR UPDATE, conditional updates, serializable isolation and retry behavior are runtime transaction design, not relation annotations.
- **UUIDv7:** client-generated IDs or PostgreSQL uuidv7() have version/platform implications; server builtin requires PostgreSQL 18+. Do not assume dbgenerated() is portable.
- **Immutability:** database grants/triggers plus application policy may be needed to prevent UPDATE/DELETE of financial ledger rows. Model syntax alone cannot guarantee immutable data.
- **Geography:** no geographic extension or PostGIS columns are assumed; zones use approved normalized selectors.

Prisma validation has not been run because Prisma is not installed or configured. These snippets are not a schema.prisma file and do not resolve business open questions.
