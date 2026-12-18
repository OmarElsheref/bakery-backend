# Prisma compatibility review

Prisma is the intended ORM, but it is not in package.json and no major version is pinned. This matrix records what the logical design needs without inventing version compatibility.

| Design feature | Candidate model representation | Compatibility status |
|---|---|---|
| Singular model / snake_case physical name | Model and field mapping annotations | Intended standard; verify exact syntax in selected major. |
| UUID and UUIDv7 | String/native UUID mapping and a single ID generator | UUID scalar mapping expected by design; UUIDv7 generation syntax/version remains unverified. |
| NUMERIC | Decimal field with native database mapping | Exact precision/scale and rounding unresolved; verify generated client behavior. |
| timestamptz/date/time | Native date/time mappings | Verify selected precision and local scheduling conversions. |
| JSONB | Json field/native mapping where supported | Schema/version/size validation still application-owned. |
| Relations and composite keys | Explicit relation fields, @@id/@@unique where suitable | Verify same-parent FKs and relation naming across all models. |
| Partial unique/exclusion/deferred constraints | Reviewed custom SQL migration | Do not assume all are expressible in Prisma schema or introspected losslessly. |
| CHECK constraints | Custom migration or supported schema syntax per pinned major | Verify migration drift and generated-client error mapping. |
| Row locks/SKIP LOCKED/isolation | Transaction API or parameterized SQL | Verify selected version/driver behavior; require integration tests. |
| Append-only permissions/triggers/partitions | Custom SQL and database role provisioning | Requires DBA/deployment workflow beyond generated client. |

## Handoff rule

Phase 5 must pin PostgreSQL and Prisma versions before producing executable schema. For each feature, record one of: supported directly with selected-version evidence; custom SQL migration; application enforcement; or deferred. Validate clean database creation, introspection/schema drift, rollback/forward-fix, constraints and independent-connection concurrency. Do not run schema validation until an actual schema and pinned toolchain exist.
