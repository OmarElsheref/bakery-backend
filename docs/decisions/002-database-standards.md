# ADR 002: Proposed Database Standards

- **Status:** Proposed overall; selected PostgreSQL/UUID/timestamp/FK/constraint recommendations for the foundation were owner-approved in Phase 5.6.1. This ADR is not Accepted as a whole.
- **Date:** 2026-12-12
- **Scope:** Phase 4.1 documentation standards for future Phase 4 database design and Phase 5 PostgreSQL/Prisma integration.
- **Decision owner:** Project owner (pending review).

## Context

**Phase 5.6.1 approval overlay:** FS-007–FS-008 and FS-016–FS-017 approve the foundation direction for PostgreSQL 18/native DB UUIDv7, `TIMESTAMPTZ(3)`, database-owned creation/update timestamps, RESTRICT FKs, and named DB constraints/indexes. Actual server/toolchain compatibility and exact custom SQL remain gates. Other database standards in this ADR remain proposals. See the [owner record](../database/final-review/foundation-schema-owner-approval.md).

The backend currently provides NestJS infrastructure and business/domain documentation, but no PostgreSQL connection, Prisma schema/client, or database migration. The roadmap separates database design/ERD (Phase 4) from PostgreSQL and Prisma integration (Phase 5). The system is one bakery business with multiple branches and explicitly excludes tenant IDs and multi-tenant SaaS isolation.

Phase 3.1 contains unresolved requirements that materially affect relational ownership, constraints, history, and transactions. EGP is proposed rather than confirmed. Any database standards must therefore guide consistency without silently converting those questions into business policy.

## Proposed decision

For future review, use PostgreSQL as the intended relational platform and Prisma as the intended ORM. Apply the following proposed defaults:

1. Use lowercase plural `snake_case` database tables and columns, with singular `PascalCase` Prisma models and `camelCase` Prisma fields mapped through `@@map`/`@map` as needed.
2. Prefer native PostgreSQL UUID identifiers and evaluate UUIDv7. Choose a single ID generation authority per table after pinning platform versions. PostgreSQL built-in `uuidv7()` requires PostgreSQL 18+; client-side syntax/availability depends on Prisma major version.
3. Use exact decimal representations for persisted money and fractional operational quantities. Determine precision/scale, currency code, units, and rounding only from approved domain bounds.
4. Use timezone-aware values for event instants with UTC application semantics; represent local business schedules with an explicit time-zone identifier.
5. Use relational constraints for durable invariants, query-evidenced indexes, focused transactions, explicit concurrency/idempotency strategies, domain-specific data lifecycles, and least-privilege access.
6. Keep the one-business/multiple-branch model. Do not add tenant identifiers or tenant isolation.

These choices are recommendations for owner review, not authorized schema implementation. Affected unresolved questions remain open.

## Alternatives considered

| Choice | Alternative | Reason for proposed direction | Cost or disadvantage |
| --- | --- | --- | --- |
| Relational PostgreSQL | Document database or DB-per-branch | Relational constraints and transactions fit inventory, order, payment, and audit relationships within the documented single-business model. | Requires careful migrations and relational modeling; product needs may later challenge assumptions. |
| Prisma ORM | Hand-written SQL/data mapper only | Prisma is the planned project stack and can provide typed access while preserving PostgreSQL features through reviewed migrations. | ORM syntax/version can lag or not represent advanced constraints; custom SQL and catalog verification may be needed. |
| UUID primary keys | Sequential integers | UUIDs can be created before insert and are less guessable; native type is supported by PostgreSQL. | Larger than integer keys; UUIDv4 insertion locality is weaker; UUIDv7 leaks approximate time. |
| UUIDv7 candidate | UUIDv4 | Time ordering may improve insertion locality and helps generate identifiers before writes. | PostgreSQL-side UUIDv7 needs v18+; Prisma behavior varies by major; timestamps are visible; not an event-ordering guarantee. |
| `numeric` for money/quantities | Floating point, integer minor units, PostgreSQL `money` | Decimal preserves exact decimal inputs; supports fractional quantity and explicit per-row currency. | Precision/rounding remains a business decision; decimal math is not free; minor units may be simpler for a confirmed currency model. |
| Explicit relation models | Implicit M:N for all links | Association lifecycle, attributes, authorization scope, audit, and history are important in this domain. | More model/table detail for genuinely simple pure relationships. |
| Database constraints | Application checks only | Other writers and concurrent operations must not bypass durable invariants. | Constraint changes require operational migration planning and public error mapping. |
| Query-driven indexes | Index every FK/filter/status | Balances lookup speed against write/storage/vacuum cost and avoids speculation. | May require later index rollout as actual traffic patterns emerge. |

## Consequences

### Positive

- Database naming and client naming remain readable in their respective contexts.
- Standards encourage explicit precision, scope, history, and concurrency decisions rather than relying on accidental ORM defaults.
- Future design can be traced to open business questions and reviewed in bounded pieces.
- Security and lifecycle concerns are considered before personal, financial, and audit data is persisted.

### Negative and operational costs

- Owner approval and version compatibility checks are required before these standards become implementation rules.
- Some PostgreSQL features may need custom SQL migrations not expressible in the chosen Prisma version.
- UUIDv7 may force PostgreSQL 18+ or a specific application generator and adds compatibility/leakage trade-offs.
- Decimal scale, local-time semantics, soft-delete uniqueness, and ledger correction add domain modeling work.
- Index and concurrency decisions require real query plans and independent-connection tests later.

## Open matters not decided by this ADR

This ADR does not decide: branch selection/pricing/assignments; user identifiers, verification, sessions, consent, and recovery; stock reservation/expiry/negative stock; unit conversion and costing; production/recipe lifecycle; currency/accounting/tax/invoices; payment provider/capture/cash/refund; delivery/fulfillment; coupons/loyalty; custom quote/deposit behavior; review/notification behavior; audit retention; deletion/anonymization; SLOs, backups, or RPO/RTO. See [database design readiness](../database/database-design-readiness.md) for the full OQ trace.

## Implementation and review

No schema, migration, package, runtime configuration, repository, seed data, or application behavior is changed by this ADR. Before Phase 5, the owner should accept/revise the standards, pin PostgreSQL and Prisma versions, and approve the migration strategy. Revisit UUID generation, exact decimal scales, and custom constraint/index support against the selected versions at that time.

## References

- [PostgreSQL 18 UUID type](https://www.postgresql.org/docs/18/datatype-uuid.html)
- [PostgreSQL 18 UUID functions](https://www.postgresql.org/docs/18/functions-uuid.html)
- [Prisma ORM v7 schema API](https://www.prisma.io/docs/orm/v7/reference/prisma-schema-reference)
- [Project database standards](../database/README.md)
- [Database design readiness](../database/database-design-readiness.md)
- [ADR 001: single business with multiple branches](001-single-business-architecture.md)
