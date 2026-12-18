# Proposed database seed strategy

**Status: design only.** No seed file or data has been created.

## Data categories

| Category | Examples | Future handling |
|---|---|---|
| Stable reference catalogue | Measurement unit codes, supported currency codes, notification type registry | Versioned, deterministic identifiers; owner-approved values and lifecycle. |
| Security catalogue | Backend-defined permission codes and protected system role definitions | Release-controlled and idempotent; never allow an administrator to invent executable permission codes. |
| Initial administrator bootstrap | First protected administrator assignment | One-time controlled operational flow with secret supplied out of band, forced credential setup, audit, and recovery procedure; no committed default password. |
| Development fixtures | Fake customers, products, orders, reviews and inventory | Test/development only, isolated from production configuration and clearly synthetic. |
| Test fixtures | Minimal records for a test case | Created by test setup/factory and cleaned in an isolated database; not a production seed. |

## Ordering and idempotency

Seed dependencies follow the migration graph: reference codes, permission catalogue, protected role definitions, then explicitly controlled bootstrap. Domain reference data is loaded only when its domain is approved and migrated. Re-running a seed must converge to the same intended reference state without duplicate rows or overwriting owner-managed data.

Use stable codes as natural keys only where the registry defines them as immutable; otherwise use generated IDs with a deterministic lookup/upsert. Define whether an update is safe for each reference value. Seed operations should be transactional when a partial catalogue would violate an invariant and should log privileged bootstrap changes without logging credentials.

## Environment safeguards

- Production seed command must be distinct from development/sample fixture commands.
- Production startup must not implicitly create administrator accounts or sample commerce records.
- Require explicit environment and operator authorization before bootstrap actions.
- Keep secrets in a secret manager/process environment; never store a password, token, provider key, or connection string in seed source.
- Prohibit fake customers, orders, reviews, payment transactions, stock balances, or inventory movements in production.
- Preserve consent, financial, stock, audit, and outbox truth; seed is not a way to fabricate historical operational evidence.

## Owner decisions

Initial currencies, units and system roles/permissions require approval. Gift-card or loyalty reference records are conditional on policy approval. This plan does not select a production administrator, password, currency scale, tax setup, or notification provider.

