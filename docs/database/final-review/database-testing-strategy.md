# Proposed database testing strategy

**Status: plan only.** The repository currently uses Vitest for application tests. Phase 4.12 creates no executable database tests. Phase 5 must choose a disposable PostgreSQL test environment and preserve the existing test framework.

## Test layers

1. Static design checks: registry/ERD name and FK-target consistency, requirement/OQ link validity, generated Prisma validation after version pinning.
2. Migration tests: clean initialization, sequential upgrade from the prior supported state, migration failure behavior, schema introspection, and safe reset only in disposable test databases.
3. Constraint tests: FK actions, uniqueness including partial uniqueness, check constraints, decimal scale, timestamp behavior, and immutable-row policy.
4. Integration tests: use real PostgreSQL for transactions, locking, isolation, SKIP LOCKED, JSONB/native types, and custom SQL that mocks cannot faithfully represent.
5. Concurrency tests: synchronized competing requests with controlled barriers; assert one valid winner and a reconciled ledger/balance.
6. Recovery tests: worker crash/lease expiry, duplicate delivery, retry, late provider callback, backfill restart, and restore rehearsal.
7. Authorization/privacy tests: branch isolation, customer ownership, default-deny, role-version invalidation, redaction, retention and anonymization rules.
8. Reporting tests: source reconciliation and permission scope; do not treat a passing query test as accounting sign-off.

## Required coverage

- Registration and identity normalization; password-reset single use; refresh-token rotation/reuse detection.
- Role grant scope, no self-escalation, last protected administrator, branch boundary, and employee termination revocation.
- FK, unique, check, composite key, and referential-action cases; rollback leaves no partial audit/outbox record.
- Product configuration and price snapshots survive later product changes.
- Purchase approval and partial receipt are idempotent; stock posting is atomic.
- Reservations cannot oversell, double-allocate, or consume expired/quarantined stock.
- Lot allocation follows approved FEFO policy while financial valuation remains a separate approved method.
- Recipe version is pinned to production; consumption/output/waste reconcile; duplicate completion cannot post twice.
- Transfer dispatch and receipt avoid double counting and preserve in-transit state.
- Checkout and order creation are idempotent; stale price/availability is rejected safely.
- Duplicate/late payment callbacks, allocations, refunds, coupon redemptions, points, and gift-card uses reconcile to immutable source records.
- Quote acceptance racing quote revision yields one valid accepted version; conversion creates one order.
- Review eligibility, publication, consent, and notification retry follow owner policy.
- File version/scan/reference lifecycle, audit event append-only behavior, outbox deduplication and retry.
- Privacy request preserves records under approved legal holds; backups and restoration are verified.

## Environment and CI guardrails

Integration tests must never point at a developer's or production database. Use isolated credentials/database names, fail fast when the configured target is outside the allowlist, and clean only the disposable test schema. Apply migrations from scratch in CI and retain test output artifacts without secrets. Pin PostgreSQL and Prisma versions once selected.

Current build, lint, unit and E2E checks validate application code only. They do not validate PostgreSQL or Prisma behavior.

