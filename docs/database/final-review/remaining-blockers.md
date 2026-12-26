# Remaining blockers and owner decisions

## Phase 5.6.1 foundation status

FS-001–FS-018 are approved within the exact recommendation scope and conditions recorded in the [owner approval record](foundation-schema-owner-approval.md). Do not list those as still awaiting the same approval. Remaining foundation decisions and compatibility/environment gates are itemized in [foundation-schema-remaining-decisions.md](foundation-schema-remaining-decisions.md). The eight-model schema is not yet executable-ready and the database environment is unverified; migration execution remains blocked.

## Blocks executable PostgreSQL/Prisma baseline

- Local PostgreSQL 18.7 storage and the `bakery_dev`, `bakery_test`, and `bakery_shadow` targets are provisioned on the existing loopback-only instance. Positive and negative role connectivity checks passed. The existing Windows PostgreSQL 14/18 services remain unverified and unused. Prisma shadow replay permission and migration ownership/recovery remain unverified because migrations were not run; see the [Phase 5.6.3 report](../infrastructure/phase-5.6.3-verification.md) and [upgrade/recovery plan](../infrastructure/postgresql-upgrade-plan.md).
- Approve the consolidated logical model and field-level dictionary, including source omissions marked incomplete. The 327 candidates are not a final physical table mandate.
- Establish migration ownership, secret/config handling, backup/restore expectations, connection-pool limits, and operational deployment controls before production persistence.

## Blocks affected business domains

- Identity: OQ-ID-001..009 for identifier, verification, credential, session, recovery, and MFA policy.
- Organization and access: OQ-ORG-001..004 and OQ-ADM-001 for branches, employment, role scope, delegation, and administration.
- Catalog/Sales: OQ-CAT-001..003 and OQ-SALES-001..003 for option, price, branch availability, cart, reservation, totals, and order transitions.
- Procurement/Inventory/Production: OQ-PROC-001..002, OQ-INV-001..006, OQ-PROD-001..004 for approvals, units, reservation, expiry, costing, recipes, yield, and capacity.
- Finance/Fulfillment: OQ-FIN-001..007 and OQ-FUL-001..004 for currency/tax, providers, cash, deposits, refunds, settlement, delivery and slots.
- Marketing/Engagement/Custom work: OQ-MKT-001..005, OQ-ENG-001..002, OQ-CUSTOM-001..004 for promotion, loyalty, stored value, review, support, consent, quotation and acceptance.
- Data, audit, operations: OQ-DATA-001, OQ-AUD-001..002, OQ-OPS-001..002 for retention/privacy, audit access and retention, recovery and deployment.

These identifiers remain open/TBD; consult the [source register](../../business/open-questions.md). Grouping here is navigation only and does not alter source wording or priority.

## Gate distinction

The repository can proceed to owner review and bounded PostgreSQL/Prisma infrastructure preparation after platform choices. That does not authorize implementing every business table. Each feature migration remains gated by its requirements, owner-approved rules, field completeness, dependencies, and integration evidence.

