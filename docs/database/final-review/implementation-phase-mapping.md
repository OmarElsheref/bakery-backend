# Entity and invariant implementation phase mapping

**Status: provisional roadmap mapping.** Every registry entity has an individual roadmap phase mapping in the [entity registry](database-entity-registry.md). Counts cover 327 logical source candidates, including conditional extensions; they do not mean that all rows should be created in Phase 5.

| Roadmap phase | Database design handoff | Key prerequisites / gates |
|---:|---|---|
| 1-3 | Existing app foundation and requirements | Preserve current implementation and requirement IDs. |
| 4 | Phase 4.1-4.12 design baseline | Owner review; unresolved OQs retained. |
| 5 | PostgreSQL/Prisma infrastructure | Version/platform choice, secrets/operations, migration workflow and readiness; infrastructure only. |
| 6-9 | Identity, RBAC, Customer, Organization | Identity/session/MFA, role/scope, privacy, customer ownership, branch/employment decisions. |
| 10-11 | Catalog and customization/media | Catalog ownership, branch pricing, product configuration, price history, file safety. |
| 12-16 | Procurement, Inventory, Recipes, Production, transfers/waste | Supplier approvals, units, reservations, costing, recipe/version, capacity and stock invariants. |
| 17-18 | Content and Engagement | Publication, review eligibility/moderation, privacy and consent. |
| 19-23 | Cart/pricing, Marketing, Orders, Finance, Fulfillment | Price/tax/currency, coupon/loyalty, payment/refund/cash, reservation and delivery policy. |
| 24-27 | Custom creations, loyalty completion, notifications/support, administration/audit | Quote/deposit, consent/channels, support access, approval and audit decisions. |
| 28 | Reporting and analytics | Definitions, reconciliation, accounting sign-off, authorized access. |
| 29 | Testing and performance | Owner-approved SLOs, representative data and measured optimization. |
| 30 | Deployment and CI/CD | Backup/restore, migration, availability/recovery targets, monitoring and rollback. |

The exact candidate counts are in [entity counts](entity-counts-by-domain.md): 327 mapped across proposed feature groups, including 20 Marketing and 29 Finance candidates. Source design-domain counts differ from implementation-phase counts. Shared File candidates are mapped as prerequisites; Identity/Organization candidates precede dependent features. Consent spans Customer and Notifications. Analytics, performance, and deployment may consume data without introducing a new authoritative business entity.

## Invariant ownership

- Identity and credential state: Phase 6; grant and branch scope: Phase 7, after Branch exists in Phase 9.
- Customer ownership and privacy: Phase 8 and privacy/support integrations in Phase 26.
- Branch placement and working hours: Phase 9.
- Catalog price/configuration history: Phases 10-11; Sales quote/order snapshots: Phase 19/21.
- Procurement receipt to stock: Phases 12-13; inventory ledger/reservations/transfers: 13/16.
- Recipe pinning and production consumption/output: Phases 14-15, coordinated with Inventory.
- Payment allocation/refund/cash: Phase 22, separate from Order status in Phase 21.
- Fulfillment promise/handoff: Phase 23, coordinating Organization and Production.
- Marketing redemption/loyalty ledger: Phases 20/25; Sales remains price snapshot owner.
- Custom quote acceptance/order conversion: Phase 24 with Sales/Finance/Production.
- Audit/outbox/settings/retention: introduced at earliest consuming feature and expanded under Phase 27.

