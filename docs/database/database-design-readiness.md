# Database Design Readiness and Traceability

> **Status: PROPOSED — business schema remains gated.** Phase 5.1 infrastructure preparation is recorded below; it does not resolve business decisions or authorize executable schema work.

## How to use this register

Phase 4 can begin with conceptual discovery and a provisional ERD, as the [roadmap](../roadmap/development-roadmap.md) states. Do not finalize affected entities, cardinalities, uniqueness, lifecycle, snapshots, or transaction invariants until the linked owner decisions are made or explicitly bounded as provisional. Unrelated technical standards may be reviewed in parallel. Every OQ below remains open according to [the source register](../business/open-questions.md); resolve that source first and then update this trace. In the table, a range such as `OQ-ID-001..009` is inclusive and represents each numbered question in that range, not just the endpoints.

| Area | Current direction | Open questions that can change database design | Readiness consequence |
| --- | --- | --- | --- |
| Database and ORM | Phase 5.1 pins local PostgreSQL 18.7 and Prisma 7.10.1 packages and prepares development/test Compose services; Docker execution is unverified | Version compatibility and production platform remain decisions; OQ-OPS-001/002 affect operation | Infrastructure preparation is **PARTIALLY_COMPLETE**. Docker is unavailable, so Compose validation, service startup/health, and connectivity remain blocked. Phase 5.2 has not started; all affected business schema remains gated. |
| Business topology | **APPROVED:** one business with multiple branches; no tenant IDs | OQ-ORG-001..004, OQ-ADM-001; branch ownership, price scope, assignments, RBAC, admin workflows | Preserve business/branch scope; no tenant key. Affected branch relationships remain provisional. |
| Identity and privacy | Identity/account capabilities are future scope; privacy minimization is proposed | OQ-ID-001..009, OQ-DATA-001 | Email/phone uniqueness, verification, session/token tables, consent evidence, deletion shape, and token retention are not final. |
| Customer, employee, and branch records | Phase 4.3 has a proposed 11-entity logical design linked to Phase 4.2 User and UserRoleAssignment; no executable schema exists | OQ-ORG-001..004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002, OQ-FUL-001..004, OQ-SALES-002 | Profile/address requiredness, address default fallback, employee assignment/status, branch lifecycle, local schedule/DST behavior, retention, and cross-domain authorization remain owner decisions. Review [Phase 4.3 design](customers-employees-branches/README.md); it does not close OQs. |
| Catalog | Phase 4.4 has a proposed 22-entity Catalog design ([documents](products-customization/README.md)) | OQ-CAT-001..003, OQ-ORG-002, OQ-PROD-001, OQ-FIN-001/002 | Option cardinality/pricing, branch price, currency scale, version snapshots, bundles and fulfillment classification remain open. The design does not close owner questions. |
| Procurement | Phase 4.5 contains a proposed 25-entity design ([documents](suppliers-procurement/README.md)); Phase 4.6 now supplies proposed targets for its Ingredient/UOM/StockLocation/InventoryLot/StockMovement references | OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006, OQ-FIN-001..007, OQ-AUD-001/002 | Supplier onboarding/price approval, PO thresholds, receipt exceptions/tolerances, units/conversion, costing, returns, Finance matching and retention remain open. Review [Phase 4.5 decisions](suppliers-procurement/open-decisions.md) and [Phase 4.6 integration contract](ingredients-inventory/procurement-integration.md); no policy is closed. |
| Inventory and production | Phase 4.6 proposes 31 Inventory entities ([documents](ingredients-inventory/README.md)); Phase 4.7 proposes 47 Recipe/Production entities ([documents](recipes-production/README.md)) | OQ-INV-001..006, OQ-PROD-001..004 | Unit/rounding, reservation/quality, costing, recipe release, MTO, resource capacity/schedule and labor availability remain open. Review both open-decision registers; proposals do not close owner questions. |
| Finance and payments | Phase 4.9 proposes Payment/Attempt/Transaction/Allocation, refund/dispute, settlement/reconciliation and cash-custody structures | OQ-FIN-001..007 | Currency/scale/tax, provider protocol, capture timing, cash collection, cancellation and refund policies still block final constraints and implementation. Review [Phase 4.9 readiness](payments-fulfillment/open-decisions.md). |
| Sales, cart and orders | Phase 4.8 proposes 30 entities (including shared IdempotencyKey) and uses a view for the financial summary; no Sales runtime/schema is implemented | OQ-SALES-001..003, OQ-CAT-001..003, OQ-ORG-002, OQ-INV-001..006, OQ-PROD-001..004, OQ-FIN-001..007, OQ-FUL-001..004, OQ-MKT-001..005 | Currency/tax, option rules, quote freshness, reservation/confirmation, order/cancel/return policy, fulfillment and payment boundaries remain open. Review [Sales open decisions](cart-orders-pricing/open-decisions.md); no question is closed. |
| Fulfillment | Phase 4.9 proposes branch/zone/fee, slot/capacity, reservation, assignment, attempts and proof | OQ-FUL-001..004 | Slot/calendar/fees, carrier/tracking/privacy and branch/mode changes still block final serviceability, cardinality and transaction policies. Review [Phase 4.9 readiness](payments-fulfillment/open-decisions.md). |
| Marketing, promotions, loyalty, and stored value | Phase 4.10 documents 42 retained concepts after consolidating coupon use into PromotionRedemption; it reuses Sales price snapshots and Identity consent. Gift-card records remain conditional future design. | OQ-MKT-001..005; OQ-SALES-001..003, OQ-CAT-001..003, OQ-FIN-001..007, OQ-ENG-002, OQ-DATA-001, OQ-AUD-001/002, OQ-OPS-001/002 | Stacking/priority, coupon eligibility and caps, earning/redemption/expiry/reversal, adjustment authority, tier/reward/referral scope, consent/retention, currency/tax, gift-card legal/accounting treatment, and concurrency/recovery remain open. Review [Phase 4.10 design](marketing-loyalty/README.md); it closes no OQ and enables no implementation. |
| Content, custom creations, and engagement | Phase 4.11 proposes 57 entities after evaluating 60 candidates, using typed File and external owner references, exact quotation versions, customer-scoped engagement, and a pending/unconfirmed Sales Order recommendation. | OQ-CUSTOM-001..004, OQ-ENG-001/002, OQ-ADM-001, OQ-SALES-002/003, OQ-FIN-001..007, OQ-PROD-001..004, OQ-INV-001..006, OQ-FUL-001..004 | Quote expiry/deposit/cancellation, review eligibility, moderation, content approval/scheduling, feasibility, and exact Order timing remain open. Review [Phase 4.11 design](content-notifications-audit/README.md); no policy or implementation is approved. |
| Notifications and consent | Phase 4.11 separates NotificationPreference from Identity UserConsent and proposes recipient/delivery/attempt/provider-event records. | OQ-ENG-002, OQ-ID-005/007, OQ-DATA-001, OQ-OPS-001/002 | Channels, mandatory transactional exception, opt-out, retries, callback security, destination/token storage and retention remain open; no provider is selected. |
| Files, audit, and system infrastructure | Phase 4.11 proposes File metadata, append-only AuditEvent, reuse of DomainEventOutbox, consumer deduplication, job-run tracking, typed settings and privacy requests. | OQ-CUSTOM-004, OQ-DATA-001, OQ-AUD-001/002, OQ-ADM-001, OQ-OPS-001/002, OQ-FIN-002/007 | Provider/scanner, retention/deletion/legal holds, immutability/access, reviewer authority, job recovery, settings scope and privacy outcome remain owner/legal/operations decisions. Earlier domain file metadata needs future reconciliation. |

## Business requirement traceability

The following crosswalk was checked against the current [functional requirements](../business/functional-requirements.md), [business rules](../business/business-rules.md), and [non-functional requirements](../business/non-functional-requirements.md). These IDs remain in their source documents with their existing **APPROVED**, **DESIGN_DERIVED**, **PROPOSED**, or **TBD** classifications. This Phase 4.1 crosswalk does not change a requirement's classification.

| Requirement family | Database standard or readiness concern |
| --- | --- |
| FR-ID-001..007, FR-CUS-001..004, FR-ENG-002; BR-CUS-001 | Identity/contact uniqueness, consent evidence, customer ownership, credentials, and privacy lifecycle; see OQ-ID-001..009 and OQ-DATA-001. |
| FR-ORG-001..004; BR-ORG-001..004 | One-business topology, branch relationships, employee assignment, scope, and authorization; see OQ-ORG-001..004 and OQ-ADM-001. |
| FR-CAT-001..009, FR-SALES-001..007; BR-PRC-001..009, BR-SALES-001..005 | Product/options, exact pricing, quote/order snapshots, cart/checkout identity, and historic terms; see OQ-CAT-001..003, OQ-SALES-001..003, OQ-ORG-002, and OQ-FIN-001/002. |
| FR-PROC-001..004, FR-INV-001..008, FR-PROD-001..005; BR-INV-001..012, BR-PROD-001..006 | Goods receipts, units, inventory ledgers/reservations, recipe versions, costing, production consumption, and concurrent stock invariants; see OQ-PROC-001/002, OQ-INV-001..006, and OQ-PROD-001..004. |
| FR-FIN-001..006, FR-FUL-001..003; BR-FIN-001..007 | Currency, tax, payment/refund/cash facts, fulfillment slots/fees, and immutable snapshots; see OQ-FIN-001..007 and OQ-FUL-001..004. |
| FR-MKT-001..005; BR-MKT-001..004 | Campaign display, coupon eligibility, authenticated loyalty access, points ledger/adjustment, and unresolved policy coverage in [Phase 4.10](marketing-loyalty/requirements-traceability.md); no status changes and stored-value capability remains conditional. |
| FR-CUSTOM-001..004, FR-ENG-001..003; BR-CUSTOM-001 | Custom briefs, versioned quotations/acceptance, support conversations, review association/moderation, and notification delivery. See [Phase 4.11 traceability](content-notifications-audit/requirements-traceability.md), OQ-CUSTOM-001..004, OQ-ENG-001/002. |
| FR-CONT-001, FR-AN-001..002; BR-AUD-001, NFR-LOG-002 | Published content, scoped reporting, business audit and separation from operational logs. See [Phase 4.11 traceability](content-notifications-audit/requirements-traceability.md), OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001. |
| NFR-BACKUP-001, NFR-CONC-001, NFR-DATA-001..002, NFR-IDEMP-001, NFR-PERF-001..002, NFR-SEC-001..005, NFR-TEST-001, NFR-TX-001; NFR-DEP-001, NFR-AVAIL-001, NFR-SCALE-001 | Retention/privacy, least privilege, recovery, database concurrency/idempotency, transaction testing, query-driven indexing, and operational version/deployment gates; see OQ-OPS-001/002, OQ-DATA-001, and OQ-AUD-001/002. |

FR-ENG-001/003 and NFR-API-001, NFR-ERR-001, NFR-LOC-001, NFR-LOG-001, NFR-LOG-002, NFR-MAINT-001, NFR-MEDIA-001, and NFR-MON-001 remain governed by their current source documents and API/infrastructure design. This database standards phase introduces no API contract or logging behavior; where media, monitoring, or maintenance stores data, their storage/retention must follow the relevant security and lifecycle standards above.

The functional-requirement families, BR families, and database-relevant NFR families above enumerate the identifiers present in the current registers. A future requirement change must update its source register and the relevant row here together.

## Proposed readiness gates

### Phase 4.3 design status

[Phase 4.3 customer/employee/branch documents](customers-employees-branches/README.md) provide a proposed logical design and trace the relevant FR-CUS, FR-ORG, BR-CUS, BR-ORG, and OQ records. The model contains 11 proposed entities and intentionally omits a generic CustomerPreference and BranchSetting. This is a design milestone only: no owner policy is closed, no partial-index/check has been tested against a selected server, and no schema/migration is authorized. The ERD and data dictionary mark cross-domain User/Branch relations; Sales still owns cart/order branch selection and address snapshots, Fulfillment owns serviceability/capacity, and Identity owns grants.

Before detailed logical schema is accepted:

1. Review domain ownership and branch/business scope against [domain boundaries](../architecture/domain-boundaries.md) and ADR 001.
2. Resolve or explicitly bound every `Blocks DB design: Yes` question that touches the entities being modeled. A decision must be recorded in its source and linked from the ERD/data dictionary.
3. Approve currency, units, quantity resolution, time-zone treatment, identifier generation, uniqueness, soft-delete/retention, and audit correction rules relevant to the data.
4. For each relationship, document cardinality, optionality, owner, referential action, deletion lifecycle, and history/snapshot need.
5. For each invariant, identify the database constraint and/or transaction mechanism plus the authorization rule that enforces it.
6. For each index, name the expected query and provide evidence or a reason to defer measurement.
7. Review sensitive fields, data minimization, role access, retention, and backup/restore implications.
8. Record any provisional choice with assumption, affected OQs, reversibility, migration impact, owner, and review deadline.

Before implementation/migrations (later Phase 5): pin PostgreSQL and Prisma versions; verify the UUID generator/default syntax, Prisma support for native PostgreSQL types and custom constraints, deployment/minimum versions, migration tooling, secret handling, and test strategy. Test clean creation, upgrade/backfill, rollback or forward-fix, schema drift, integration/concurrency behavior, and recovery. Phase 4.1 itself does not do these operations.

### Phase 4.4 design status

[Phase 4.4 Product and Customization documents](products-customization/README.md) propose stable Product identity, sellable ProductVariant SKUs, versioned configuration, variant-scoped effective price history, branch catalog offers, and isolated Catalog boundaries. The model is still under owner review. In particular OQ-CAT-001..003, OQ-ORG-002, OQ-SALES-001/002, OQ-PROD-001, currency/rounding, configuration label snapshots, and PostgreSQL/Prisma compatibility are unresolved. No Phase 3.2 decision document was found in the repository, so no undocumented policy has been treated as approved. No executable schema, database, or migration exists.

### Phase 4.5 design status

[Phase 4.5 Suppliers/Procurement documents](suppliers-procurement/README.md) propose immutable PO revision snapshots, versioned approval-policy hierarchy, receipt/inspection/discrepancy history, and separate return lifecycle. It remains conceptual/logical only. OQ-PROC-001/002, OQ-ORG-003, OQ-INV-004..006, Finance policies and retention remain unresolved. Phase 4.6 now proposes referenced Ingredient/UOM/StockLocation/InventoryLot/StockMovement targets, while receipt exception and unit/cost policies remain open. No executable schema or behavior is authorized.

### Phase 4.6 design status

[Phase 4.6 Ingredients/Inventory documents](ingredients-inventory/README.md) propose 31 entities and resolve the naming/ownership of the Phase 4.5 Ingredient, UnitOfMeasure, StockLocation, InventoryLot and StockMovement references. The design specifies unified Ingredient/ProductVariant stock identity, shared units and versioned conversion, branch warehouses, stock locations, lots, quantity-level quality states, location balances, append-only movements, reservation allocations, candidate MWA valuation, transit transfers, adjustments/counts, waste, reorder and alerts. It remains a review proposal. OQ-INV-001..006, OQ-PROC-002, OQ-PROD-001..004, Finance/currency, quality approvals, branch scope, audit/retention, cross-domain source schemas and PostgreSQL/Prisma versions remain open. No database schema, migration, seed or application behavior is created.

### Phase 4.7 design status

[Phase 4.7 Recipes and Production documents](recipes-production/README.md) propose 47 Production-owned entities. The design pins immutable RecipeVersion references through order items and batches; models multi-level BOM planning separately from actual inventory consumption; snapshots selected Catalog configuration; separates order approval, schedule, materials, execution and quality states; and links actual input/output to Phase 4.6 movement entries. It also proposes schedule/resource/capacity records, versioned quality templates, rework genealogy, cost evidence and reports. It is documentation only. OQ-PROD-001..004, OQ-INV-001..006, Catalog/Sales/Custom Creations/Finance/food-safety/employee-availability/retention decisions and PostgreSQL/Prisma compatibility remain open. Phase 4.8 now supplies a proposed typed Sales order-line target; Sales policy and executable cross-domain FKs still require owner review. No executable schema, migration, seed or application behavior is created.

### Phase 4.8 design status

[Phase 4.8 Cart, Orders and Pricing documents](cart-orders-pricing/README.md) propose 30 entities and define typed contracts to the documented Catalog, Inventory and Production owners plus future Marketing, Finance and Fulfillment. The design preserves quote/order snapshots, quantity and money reconciliation, idempotency, transaction/outbox recovery, ownership and branch scope. It uses a view rather than a stored OrderFinancialSummary. It does not create an executable schema and deliberately leaves source OQs open. See [traceability](cart-orders-pricing/requirements-traceability.md), [open decisions](cart-orders-pricing/open-decisions.md) and [ADR 009](../decisions/009-cart-orders-pricing-architecture.md). Before implementation, resolve currency/tax/rounding, option/discount policy, reservation/capacity timing, order/cancel/return rules, privacy retention and PostgreSQL/Prisma versions.

### Phase 4.9 design status

[Phase 4.9 Payments, Refunds, Fulfillment, and Cash Management](payments-fulfillment/README.md) evaluates the 43 source candidate names and retains 42 concepts by consolidating DeliveryAssignmentHistory into append-only DeliveryAssignment rows. It specifies proposed provider-neutral payment obligations/attempts/verified transactions, refunds/disputes, settlement/reconciliation, delivery zones/fees/slots/capacity, fulfillment assignment/handoff, pickup verification and cash custody. It reuses Phase 4.8 IdempotencyKey/DomainEventOutbox, Phase 4.6 StockReservation, Phase 4.7 ProductionResourceAllocation, and Phase 4.3 Branch/Employee/hours. OQ-FIN-001..007, OQ-FUL-001..004 and related OQ-SALES/OQ-INV/OQ-PROD/OQ-ORG/OQ-DATA/OQ-AUD/OQ-OPS remain open. Review [traceability](payments-fulfillment/requirements-traceability.md), [open decisions](payments-fulfillment/open-decisions.md) and proposed [ADRs 010–013](../decisions/010-provider-independent-payments.md). No executable schema, provider integration, migration or application behavior exists.

### Phase 4.10 design status

[Phase 4.10 Marketing/Loyalty](marketing-loyalty/README.md) evaluates 43 candidates and documents 42 concepts, reusing Sales price snapshots, shared idempotency/outbox patterns, and Identity UserConsent. Coupon use is consolidated into PromotionRedemption. OQ-MKT-001..005 and affected Sales/Catalog/Finance/Privacy/Audit/Operations questions remain open; gift-card models remain conditional. Proposed ADRs 014–017 and traceability do not authorize runtime or executable schema work.

### Phase 4.11 design status

[Phase 4.11 Content/Custom Creations/Engagement/Notifications/Support/Files/Audit/System design](content-notifications-audit/README.md) evaluates 60 candidates and proposes 57 entities: four concepts are consolidated/reused and CustomRequestFeasibilityAssessment is justified as an addition. It reuses versioned Identity UserConsent/RBAC, CustomerProfile/Branch, Catalog, Sales Order/OrderItem/OrderRevision, Finance PaymentAllocation/Refund, Inventory/Production owner contracts, shared IdempotencyKey and the DomainEventOutbox convention. It proposes exact-version quotation acceptance with one pending/unconfirmed Sales Order recommendation, centralized File metadata with typed attachments, and append-only business audit separated from request logs. OQ-CUSTOM-001..004, OQ-ENG-001/002, OQ-DATA-001, OQ-AUD-001/002, OQ-ADM-001, related cross-domain OQs and all storage/provider/retention details remain open. Review [traceability](content-notifications-audit/requirements-traceability.md), [open decisions](content-notifications-audit/open-decisions.md), and proposed [ADRs 018–024](../decisions/018-versioned-content-publication.md). No executable schema, migration, provider, storage, queue, or behavior exists. 


### Phase 4.12 consolidated review status

The [Phase 4.12 final review](final-review/README.md) consolidates the current Phase 4.1-4.11 documentation. It records 327 distinct model names and 580 unique relationship assertions, with entity and relationship registries, field dictionary, ERD partitions, findings, and Phase 5 handoff. The outcome is **CONDITIONALLY_READY** for owner review only. It does not approve business policies or executable schema; all 59 source OQs remain open/TBD. Phase 5.1 has selected local versions and prepared tooling, but no database connection, schema, migrations, seeds, or database operations were performed; Docker runtime verification is blocked by unavailable tooling. See [ADR 025](../decisions/025-consolidated-database-design-baseline.md), proposed [ADR 026](../decisions/026-local-postgresql-prisma-environment.md), and the [Phase 5.1 readiness record](infrastructure/phase-5.1-verification.md). Phase 5.2 remains unstarted and requires separate owner authorization.

## Existing approved/proposed status

- **APPROVED:** one business with multiple branches, as recorded in [ADR 001](../decisions/001-single-business-architecture.md).
- **PROPOSED:** PostgreSQL and Prisma are the local development target selected for Phase 5.1; UUIDv7 candidate; snake_case physical identifiers; exact decimal arithmetic; UTC instants; query-driven indexes; least-privilege database access. Production platform remains undecided.
- **TBD / owner decision required:** all policy questions in the table above and all precision/scale/retention numbers not explicitly approved elsewhere.
- **Prepared, not connected:** dependencies, `.env.example` variables, local Compose definitions, and documentation exist. Docker services could not be run in this environment.
- **Not implemented:** no Prisma schema/configuration, generated client, application PostgreSQL connection, migrations, seeds, or business tables exist; reserved source directories remain placeholders.

## Sources

- [Open business questions](../business/open-questions.md)
- [Development roadmap and database-design gates](../roadmap/development-roadmap.md#database-design-gates)
- [Project overview and current repository assessment](../business/project-overview.md)
- [Domain boundaries](../architecture/domain-boundaries.md)
