# Constraints and Indexes

> **Status: Proposed PostgreSQL design.** Validate DDL against selected server and ORM. No migration is created.

## Invariants and enforcement

| Invariant | Candidate database enforcement |
| --- | --- |
| Stable item/unit/category codes | Unique key; normalized expression if case-insensitive policy is selected |
| InventoryItem has exactly one source | CHECK matches item_type to one Ingredient or ProductVariant FK; unique subtype FK |
| Compatible unit | UnitOfMeasure has UNIQUE(id,dimension); source and target conversion FKs include dimension, preventing cross-dimension conversion in the database |
| Ingredient base unit equals stock base unit | Add unique target key (id,base_unit_id) on Ingredient and composite FK from InventoryItem (ingredient_id,base_unit_id); ProductVariant item uses its InventoryItem base unit |
| Conversion valid | factor > 0; different units; equal dimensions; valid effective interval; unique version |
| No overlapping effective conversions | Range exclusion or serialized pair lock/check |
| Parent valid | Self-parent CHECK, same-scope composite FK; recursive cycle check under serialized write |
| Branch owns location | Composite ownership keys through Warehouse; endpoint consistency validated |
| Lot dates valid | expiration >= manufacture when both present |
| One balance per grain incl. NULL lot | PostgreSQL 15+ UNIQUE NULLS NOT DISTINCT, or separate NULL/non-NULL partial unique indexes |
| Nonnegative quantities | CHECK physical/reserved >= 0 and reserved <= on_hand; eligibility in transaction |
| One posting per source retry | Unique idempotency key and source operation; unique movement per operation |
| Reservation reconciles | Row checks plus transactional aggregates: allocated=consumed+released+outstanding |
| One active alert per condition | Partial unique index with null-safe scope key |
| Transfer endpoint/quantity consistency | Different-location CHECK, composite ownership FK; cumulative bounds in transaction |
| Count/adjustment/waste posts once | Unique operation/source-result key |
| Waste <= eligible physical | Lock balance, release reservation if approved, compare and post |
| Reorder thresholds valid | Nonnegative checks, min<=max, safety<=max, positive demand window |

Cross-row invariants do not belong in normal CHECK expressions. Use locks/unique keys or reviewed deferred constraint triggers. An application pre-check alone is unsafe under concurrency.

## Query-driven indexes

- Item: unique code and each source FK.
- StockBalance: unique NULL-safe grain; location/item/state for availability; item/state/location for allocation; lot for recalls.
- InventoryLot: item/expiry/received/ID for FEFO; supplier batch/expiry.
- Movement entries: item/location/lot/posting time; location/item/time; operation. Do not duplicate PK/unique indexes.
- Reservations: branch/status/expiry; active item/location/lot allocations; unique source owner.
- Transfers: source/destination branch/status/created; open dispatch/receipt by transfer; transit location/lot.
- Counts/adjustments/waste: scope/status/date; unique source posting.
- Cost: scope/item/currency/sequence and posting time; unique source movement.
- Reorder/alerts: active rule by scope/item; active alert type/status/dedup; expiry lot.

Index column order follows actual predicates, scope and sort. Validate EXPLAIN with representative volume; keep optional reporting indexes only when measured.

## PostgreSQL and Prisma compatibility

Candidate features: CHECK, composite FK, partial/expression indexes, NULLS NOT DISTINCT, range exclusion/GiST, exact numeric and row locks. NULLS NOT DISTINCT requires PostgreSQL 15+; built-in UUIDv7 generation is PostgreSQL 18+. No minimum version is selected; older servers require alternate design.

Prisma ORM 7 supports schema.prisma; partial indexes require the partialIndexes Preview feature (documented from 7.4). Complex CHECK/exclusion/range/NULLS NOT DISTINCT constraints may need reviewed custom SQL. As reviewed 2026-12-14, Prisma 8 is a release candidate and its contract/migration approach differs; do not choose an RC for production merely because current docs describe it. Pin a supported GA version before schema work. See [Prisma release status](https://www.prisma.io/docs/orm/release-status), [Prisma 7 indexes](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/indexes), [PostgreSQL 18 constraints](https://www.postgresql.org/docs/18/ddl-constraints.html), [UUID type](https://www.postgresql.org/docs/18/datatype-uuid.html), [range types](https://www.postgresql.org/docs/18/rangetypes.html).

Trace: NFR-CONC-001, NFR-TX-001, NFR-IDEMP-001; requirement mappings in requirements-traceability.md.
