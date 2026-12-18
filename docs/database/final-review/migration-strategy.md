# Proposed migration strategy

**Status: design only.** No migration files have been created. The dependency order follows the [database dependency graph](database-dependency-graph.md), while business tables are introduced with their roadmap feature rather than all at the start of Phase 5.

## Migration batches

| Batch | Proposed contents | Dependency and gate |
|---|---|---|
| A. Infrastructure | PostgreSQL baseline, migration metadata, narrowly privileged runtime roles where the deployment design requires them | Phase 5 environment and version decisions; no business-domain table by default. |
| B. Identity core | User, identifiers, credential/session and verification records, Permission, Role, RolePermission, security evidence | Identity/session/MFA policy and security review; proposed schema must be version-pinned. |
| C. Organization and customer | Branch, employee profile/placement, customer profile/address | Branch ownership and employment/customer identity decisions; add branch-scoped role FK only after Branch. |
| D. Catalog and media | Category, product, variants/configuration/price history, File/FileVersion and typed media references | Pricing, branch offering, customization and file-safety decisions. |
| E. Procurement and inventory | Suppliers, purchase/receipt evidence, ingredients/units, warehouses/locations/lots, balances, movements, reservations | Procurement approvals, units, stock policy, costing and concurrency decisions. |
| F. Recipes and production | Recipe/version/line, production schedules/orders/batches, consumption/output | Recipe release, yield, capacity and costing decisions. |
| G. Sales | Cart/pricing quote, idempotency, order and immutable item/address/price snapshots | Currency/tax, pricing, reservation timing, order transitions, branch availability. |
| H. Finance and fulfillment | Payment/allocations/refunds/cash, provider event records, delivery/pickup zones/slots | Provider, tax/invoice, deposit/refund, cash custody and fulfillment decisions. |
| I. Marketing and loyalty | Promotion/coupon/redemption, points/reward, conditional gift-card records if approved | Stackability, legal stored value, expiry, consent and reconciliation decisions. |
| J. Content and shared capabilities | Custom quotes, reviews/favorites, notifications/support, audit/outbox/settings/privacy | File policy, consent/channels, audit access, retention, quote/deposit, support policy. |

Batches are an ordering proposal, not a promise that all entities in a batch are approved or necessary for first launch. The registry's roadmap phase is the entity-level mapping.

## Safe change procedure

1. Pin supported PostgreSQL and Prisma versions and record the compatibility decision.
2. For each migration, state the owning domain, affected models, requirement/OQ references, lock/availability impact, backfill, rollback or forward-fix plan, and validation queries.
3. Prefer additive expand steps: add nullable field/table/index, deploy compatible application code, backfill in bounded chunks, validate, then enforce NOT NULL/uniqueness in a later migration.
4. Build constraints only after existing rows satisfy them. For PostgreSQL-specific features, review generated SQL and add carefully maintained custom SQL when needed.
5. For large tables, assess lock duration and rehearse against representative data before deployment.
6. Deploy schema before code that depends on it, then remove old columns only after all readers/writers are migrated (expand-and-contract).
7. Backfill from the documented source of truth, make jobs restartable/idempotent, count and validate rows before and after, and retain an auditable completion record.
8. If a migration fails, stop dependent deployment, inspect DDL state, restore service compatibility, and issue a reviewed forward fix. Do not reset or destructively recreate production data.
9. Test backup/restore and the exact deployment sequence in a disposable environment before production change approval.

Audit, File, outbox, or idempotency infrastructure may move earlier only if the first consumer needs it; record the owning domain and dependency. Circular lifecycle references should use a nullable first step or owner command only when it preserves the final invariant. Production and analytics entities should not be created during initial database infrastructure without an approved feature need. No SQL execution, live migration, or backfill is part of Phase 4.12.

