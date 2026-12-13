# Product Price History

> **Status: Proposed effective-dated authoritative prices.** No current-price cache or executable table is created.

## ProductPriceHistory (`product_price_history`)

Prices attach to a sellable `ProductVariant`, not Product and not Branch in this initial design. Proposed columns:

| Column | Prisma field | Type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Price revision identifier. |
| `product_id` | `productId` | `uuid` | NOT NULL | Enables composite variant ownership FK. |
| `product_variant_id` | `productVariantId` | `uuid` | NOT NULL | Sellable variant. |
| `configuration_version_id` | `configurationVersionId` | `uuid` | NOT NULL | Revision whose price set this is. |
| `currency_code` | `currencyCode` | `char(3)` | NOT NULL | ISO 4217 code. |
| `amount` | `amount` | `numeric(19,4)` candidate | NOT NULL | Exact decimal; final scale TBD. |
| `effective_from` | `effectiveFrom` | `timestamptz` | NOT NULL | Inclusive UTC instant. |
| `effective_to` | `effectiveTo` | `timestamptz` | NULL | Exclusive UTC instant. |
| `changed_by_user_id` | `changedByUserId` | `uuid` | NULL FK | Responsible actor. |
| `change_reason` | `changeReason` | `text` | NULL | Administrative rationale, bounded by access policy. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL | Immutable event timestamp. |

Composite FKs ensure variant belongs to Product and version belongs to the same Product. Unique `(product_variant_id, configuration_version_id, currency_code)` permits one canonical price per variant/version/currency (if scheduled changes within a revision are needed, replace with a distinct price schedule design before implementation). A check enforces `amount >= 0`, a valid upper bound once defined, valid currency-code shape, and `effective_to IS NULL OR effective_to > effective_from`. Actor/variant/version deletes are RESTRICT; price history is immutable and retained for audit/order reconstruction.

## Preventing overlap and scheduling changes

No two effective periods for the same variant/currency may overlap. PostgreSQL exclusion constraint on a range (e.g. `tstzrange(effective_from,effective_to,'[)')`) is the strongest protection but may require `btree_gist` and hand-authored SQL; neither extension nor constraint is assumed installed. A transactional alternative locks a stable `(variant,currency)` key, checks overlap, inserts the new row, closes the former period, then commits. An application pre-check alone is race-prone. The unique version key does not prevent overlapping rows across versions, so publication must coordinate the range.

Proposed price change workflow is append/close: insert a new price revision, close the prior half-open period, and atomically publish the matching configuration revision. Never overwrite the old amount. Scheduled future prices are allowed structurally but require timezone/source and cancellation semantics. Sales may use only the active version and price period. A branch override would require a separate `BranchProductPriceHistory` with documented precedence and OQ-ORG-002 approval; no `branch_id` is added here.

**Trace:** FR-CAT-005/007; BR-PRC-001/004/005/006/009; OQ-CAT-001, OQ-ORG-002, OQ-SALES-002, OQ-FIN-001.

