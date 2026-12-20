# Prisma schema organization

## Foundation layout

```text
prisma/
├── schema.prisma           # one generator and one PostgreSQL datasource
├── migrations/             # empty placeholder; no migration history yet
└── schema/                 # future domain .prisma files; currently no files
```

`prisma.config.ts` points Prisma to the `prisma/` directory. The root `schema.prisma` stays beside `migrations/` as required by Prisma 7. Domain files can be placed beside the root schema or under `prisma/schema/`; all schema files will be discovered from the configured directory. Multi-file schema support is stable in the installed Prisma version and does not need a preview flag.

Only the generator and datasource foundation is present. No empty domain schema files or invented models were added. Add each domain file with its first approved, real model.

## Domain file plan

Names below reconcile the Phase 4 entity registry with the documented ownership boundaries. They are planned filenames, not a one-file-per-entity requirement.

| Planned file | Phase 4 owner |
|---|---|
| `identity.prisma`, `authorization.prisma` | Identity and Access |
| `customers.prisma` | Customer Management |
| `employees.prisma`, `branches.prisma` | Organization and Branches |
| `catalog.prisma`, `customization.prisma` | Product Catalog |
| `procurement.prisma` | Procurement |
| `inventory.prisma` | Inventory |
| `recipes.prisma`, `production.prisma` | Production |
| `cart.prisma`, `orders.prisma` | Sales and Orders |
| `payments.prisma` | Finance and Payments |
| `fulfillment.prisma` | Fulfillment |
| `marketing.prisma`, `loyalty.prisma` | Marketing and Loyalty |
| `custom-creations.prisma` | Custom Creations |
| `reviews.prisma`, `support.prisma` | Customer Engagement and Support |
| `content.prisma` | Content |
| `notifications.prisma` | Notifications |
| `files.prisma` | Shared File Metadata |
| `audit.prisma` | Business Audit |
| `outbox.prisma` | Reliability / Domain Event Outbox |
| `settings.prisma` | Configuration and Governance |

Keep one write owner for each fact. A cross-domain relation or shared identifier does not transfer ownership. Use the [Phase 4.12 canonical entity registry](../final-review/database-entity-registry.md), [domain ownership matrix](../final-review/domain-ownership-matrix.md), and [domain boundaries](../../architecture/domain-boundaries.md) when a real model is introduced.

## Schema conventions

- Use PascalCase model names and camelCase Prisma field names.
- Map physical table and column names explicitly to snake_case with `@@map` and `@map`; map constraint and index names where a stable database name is required.
- Use PostgreSQL UUID columns for UUID identifiers. The UUID version and whether generation is application-side or database-side remain proposed choices until the relevant owner decision is resolved.
- Use Prisma `Decimal` with explicit PostgreSQL `numeric(p,s)` for money and fractional quantities. Do not invent precision, scale, or rounding policy.
- Map instants to timezone-aware PostgreSQL timestamps with UTC application semantics. Model local business schedules with their separate timezone rules.
- Declare relations, relation names, referential actions, composite uniqueness, and indexes explicitly. Align foreign keys with the Phase 4 ownership and referential-action matrices.
- Keep commercial and financial snapshots immutable after their defined acceptance point. Correct posted financial, inventory, and audit facts with approved compensating records rather than destructive edits.
- Review custom PostgreSQL SQL for features not represented in Prisma Schema Language, including partial/expression indexes or specialized constraints. The reviewed SQL belongs in a migration, with rollback and data-impact notes.

These are proposed standards. The Prisma foundation does not approve the 59 open business questions or finalize financial, legal, privacy, branch, inventory, production, or operational policy.

## References

- [Database standards](../database-standards.md)
- [Phase 4.12 remaining blockers](../final-review/remaining-blockers.md)
- [Prisma schema location](https://www.prisma.io/docs/orm/v7/prisma-schema/overview/location)
- [Prisma model and field mapping](https://www.prisma.io/docs/orm/v7/prisma-schema/data-model/models)
