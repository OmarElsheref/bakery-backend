# Illustrative Prisma model shapes

**Documentation only.** Prisma is not installed/configured, and its version is not pinned. The indented snippets below illustrate types, mappings, relations, composite keys and referential actions; they are incomplete and have not been validated. Do not copy into schema.prisma.

## Promotion version

    model PromotionVersion {
      id            String   @id @db.Uuid
      promotionId   String   @map("promotion_id") @db.Uuid
      versionNumber Int      @map("version_number")
      status        String
      startsAt      DateTime @map("starts_at") @db.Timestamptz(6)
      endsAt        DateTime? @map("ends_at") @db.Timestamptz(6)
      fingerprint   Bytes    @db.ByteA
      publishedAt   DateTime? @map("published_at") @db.Timestamptz(6)
      actions       PromotionAction[]
      conditions    PromotionCondition[]
      @@unique([promotionId, versionNumber])
      @@index([promotionId, startsAt, endsAt])
      @@map("promotion_versions")
    }

## Loyalty integer-points ledger

    model LoyaltyTransaction {
      id                    String   @id @db.Uuid
      accountId             String   @map("account_id") @db.Uuid
      transactionKind       String   @map("transaction_kind")
      points                Int
      sourceOperation       String   @map("source_operation")
      idempotencyKey        String   @map("idempotency_key")
      effectiveAt           DateTime @map("effective_at") @db.Timestamptz(6)
      recordedAt             DateTime @default(now()) @map("recorded_at") @db.Timestamptz(6)
      originalTransactionId String?  @map("original_transaction_id") @db.Uuid
      account               LoyaltyAccount @relation(fields: [accountId], references: [id], onDelete: Restrict)
      @@unique([idempotencyKey])
      @@index([accountId, effectiveAt])
      @@map("loyalty_transactions")
    }

Points sign/direction is a policy choice; this simplified sample uses signed Int and omits self-relation/check details. Posted rows remain immutable.

## Gift card stored value

    model GiftCardTransaction {
      id                String   @id @db.Uuid
      giftCardId        String   @map("gift_card_id") @db.Uuid
      transactionKind   String   @map("transaction_kind")
      amount            Decimal  @db.Decimal(18, 2)
      currencyCode      String   @map("currency_code") @db.Char(3)
      sourceOperation   String   @map("source_operation")
      effectiveAt       DateTime @map("effective_at") @db.Timestamptz(6)
      recordedAt        DateTime @default(now()) @map("recorded_at") @db.Timestamptz(6)
      giftCard          GiftCard @relation(fields: [giftCardId], references: [id], onDelete: Restrict)
      @@unique([sourceOperation])
      @@index([giftCardId, effectiveAt])
      @@map("gift_card_transactions")
    }

The 18,2 amount is a placeholder, not a currency decision. Production shape needs explicit signed direction, provider/payment references, reversal relation and currency consistency. The stored-value ledger is not a GL.

## Compatibility and implementation gates

- Partial indexes and effective-range exclusion constraints may require custom PostgreSQL SQL.
- CHECK constraints for nonnegative amounts, valid promotion trees, status-dependent fields and balances exceed portable Prisma model declarations.
- JSONB is only for bounded validated rule parameter payloads; no arbitrary executable rule text.
- UUIDv7 default/client generation depends on PostgreSQL and Prisma versions.
- Row locks, conditional updates and transaction isolation are runtime concurrency strategy, not schema annotations.
- Immutable ledger records may need database grants/triggers plus app ownership; Prisma model syntax alone does not enforce immutability.
- Effective date overlap and cross-row coupon/point/card balances require serialized transactions.

No Prisma validation is claimed and no executable schema is created.
