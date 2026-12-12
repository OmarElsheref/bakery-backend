# Proposed Database Standards

> **Status: PROPOSED — owner review required.** This document describes a future design policy. It is not an approved schema and does not authorize database implementation.

## Purpose and boundary

Phase 4.1 defines consistent choices that can guide Phase 4 database discovery and ERD work. It does not decide which domain entities exist in detail, settle business policy, or integrate persistence. The [roadmap](../roadmap/development-roadmap.md) gates final schema decisions on business questions that affect identity, branches and pricing, inventory, production, finance, authorization, audit, and retention.

The intended future stack is PostgreSQL with Prisma, subject to version selection and owner review. Keep database details behind application/domain-owned contracts; business rules should not depend on Prisma-generated types or leak into HTTP DTOs. Database constraints protect durable invariants even when requests arrive through different paths.

## Proposed principles

| Principle | Proposed standard | Reason and trade-off |
| --- | --- | --- |
| Relational integrity | Use PostgreSQL-native foreign keys, unique constraints, checks, and transactions for durable relational invariants. | Multiple writers and maintenance scripts must not bypass core integrity. More constraints require carefully planned migrations and error mapping. |
| Explicit ownership | Every future record has a named owning domain, a clear branch/business scope, and documented lifecycle. | Prevents duplicated truth and unauthorized cross-domain writes. Some cross-domain views may need deliberate read models. |
| Stable identifiers | Prefer native UUID primary keys, with UUIDv7 as a candidate after compatibility review. | Allows IDs before insert and reduces sequential-ID exposure; UUIDv7 exposes approximate creation time and depends on generator support. UUIDv4 remains a valid alternative. |
| Exact quantities | Do not use binary floating point for money or persisted operational quantities. Select exact decimal precision/scale from business bounds and measurement resolution. | Prevents surprising rounding. Decimal arithmetic still requires explicit rounding policy and may cost more than integer arithmetic. |
| Historical facts | Snapshot commercial terms and retain append-oriented financial, stock, and audit events where history is needed. | Current catalog/rules can change after a transaction. Snapshots and ledgers add data volume and require correction/reversal workflows. |
| Query-driven performance | Add indexes for approved query patterns and validate them with representative plans and data. | Reduces write/storage overhead and avoids speculative indexes. Index decisions may evolve as real workloads emerge. |
| Least privilege | Separate migration/owner, application runtime, and read-only reporting access where deployment permits. | Limits impact of a compromised credential; adds operations and credential management. |
| Reviewable evolution | Design migrations to be explicit, reversible where safe, and tested on representative data. | Production data cannot be treated like a disposable development database; some transformations need staged rollout rather than a simple rollback. |

## Proposed technical conventions

- Database identifiers, tables, columns, named constraints, and indexes use lowercase `snake_case`; table names are plural nouns. Prisma model names use singular `PascalCase`, and Prisma fields use `camelCase`, mapped explicitly where names differ.
- Prefer native PostgreSQL `uuid` for UUID identifiers. Do not store UUIDs as 36-character text without a specific interoperability reason.
- Use exact `numeric(p,s)`/Prisma `Decimal` for fractional commercial and operational values. Choose `p` and `s` only after max/min values, unit resolution, currency policy, and rounding boundaries are approved.
- Store event instants as timezone-aware timestamps with UTC application semantics. Store local business schedules as local wall-clock values plus an IANA timezone identifier when the business decision requires them.
- Use `NOT NULL` when the domain requires a value; use foreign keys for references; use checks and uniqueness for local, durable invariants. Keep request-only validation in the application too.
- Prefer explicit many-to-many association models for relationships with attributes, lifecycle, audit, authorization scope, or business meaning.
- Use soft deletion only where recovery or user-facing lifecycle requires it and retention/legal review permits it. Do not soft-delete immutable financial, inventory, or audit history as a generic default.
- Make transaction boundaries align with one business use case. Do not hold database locks while waiting on remote services.

These are proposed defaults, not universal rules. Domain exceptions must explain the reason, invariant, query pattern, and migration impact.

## Requirements the standards do not decide

These documents deliberately do not choose branch price ownership, customer/employee identity uniqueness, session and consent evidence, stock reservation/expiry/negative-stock policy, inventory units or costing, recipe and production versioning, taxes and invoice records, payment provider/capture/refund policy, cash reconciliation, coupon/loyalty rules, quote/deposit behavior, retention periods, audit retention, or recovery targets. See the [readiness register](database-design-readiness.md) and [open business questions](../business/open-questions.md).

No tenant key is permitted by these standards. Branch references are operational scope within the one approved business, not tenant boundaries.

## Alternatives and trade-offs to revisit

- UUIDv4 versus UUIDv7; database-side versus application-side generation; integer keys for a future bounded internal table. These choices affect portability, ordering, insert locality, leakage, and non-Prisma writers.
- PostgreSQL `numeric` versus integer minor units for monetary values. `numeric` handles explicit currency scale directly; minor units can simplify arithmetic but require currency-specific scale and conversion rules. PostgreSQL `money` is not proposed because its formatting and currency assumptions are poor fits for explicit multi-currency and API contracts.
- `timestamptz` versus timezone-free `timestamp`. `timestamptz` represents instants; it does not retain the original named time zone. Local schedules need a separate timezone rule.
- Hard delete, soft delete, archival, and anonymization. No single option satisfies all domain and statutory duties.
- ORM-managed versus database-managed timestamps and generated IDs. Choose one authority for each field to avoid inconsistent behavior across writers.

## Exception process

An exception proposal should include: standard being varied; affected table/fields; business or operational reason; data-integrity impact; security/privacy implications; query and volume evidence; alternative considered; migration/backfill/rollback plan; owner decision; and linked requirement/open-question IDs. A convenience-only exception should not weaken a domain invariant.

## Related documents

- [Naming conventions](naming-conventions.md)
- [Data types](data-types.md)
- [Constraints and indexes](constraints-and-indexes.md)
- [Transaction and concurrency conventions](transaction-and-concurrency.md)
- [Database design readiness](database-design-readiness.md)
- [ADR 002 — Proposed database conventions](../decisions/002-database-standards.md)

## References

- [PostgreSQL 18 UUID type](https://www.postgresql.org/docs/18/datatype-uuid.html)
- [PostgreSQL 18 UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html)
- [Prisma ORM v7 schema reference](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference)
- [Prisma ORM v7 model and mapping concepts](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/models)
