# PostgreSQL compatibility review

No PostgreSQL version is installed, configured or selected in the repository. This document therefore separates general data-design intent from version-specific verification; it does not claim that a target server supports a given feature.

| Feature | Intended representation | Compatibility classification | Phase 5 action |
|---|---|---|---|
| UUID columns | Native uuid | General type candidate; generator/default unselected | Choose client-side generator or database function and verify minimum version. |
| UUIDv7 | Candidate identifier ordering | Version-specific verification required | Compare target server and selected Prisma generator; review timestamp leakage and all writer paths. |
| Decimal | NUMERIC(p,s) | Native type candidate; p/s unresolved | Approve bounds, rounding and currency/quantity scales first. |
| Event/local time | timestamptz for instants; date/time plus zone for schedules | Type mapping candidate | Pin precision, session timezone, DST and application conversion rules. |
| JSONB | Bounded typed metadata | Native type candidate | Define schemas, size/depth bounds, indexing and redaction before use. |
| Composite FK/unique | Same-parent and junction integrity | Relational feature; exact DDL/schema introspection to verify | Test deferrability, nullable scope and Prisma mapping. |
| Partial unique index | Active assignment, token or current pointer | Requires custom SQL/version review | Keep source invariant; create migration and catalog test. |
| NULL-safe uniqueness | Global branch scope uniqueness | Requires server-version or expression strategy review | Choose NULLS NOT DISTINCT or a safe equivalent after minimum server selection. |
| Check/exclusion constraints | Row value checks and temporal overlap | Check is standard relational design; exclusion/version specifics to verify | Do not use CHECK for arbitrary cross-row policy. |
| Row locks/SKIP LOCKED/isolation | Safe claims and worker leases | Version and driver behavior require verification | Integration test with independent connections and bounded retry. |
| Append-only enforcement | Role grants/trigger/partition/archive | Requires custom SQL and deployment permission review | No tamper-proof claim before role/backup controls are tested. |
| Deferrable constraints | Circular creation dependency where justified | Version/ORM behavior-specific | Prefer staged nullable lifecycle when simpler; verify exact migration. |

Prisma major version is also unpinned, so compatibility of native types, generated defaults, partial indexes, deferrable FKs, locking and custom migration introspection remains deferred. No PostgreSQL feature or performance result is asserted from this matrix.
