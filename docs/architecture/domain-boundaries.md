# Proposed Domain Boundaries

Boundaries below identify business ownership and collaboration points for the future modular monolith. They are not table definitions or Prisma models. Detailed capabilities are linked to the [functional requirement register](../business/functional-requirements.md).

| Domain/module | Owns decisions and concepts | Should not own |
| --- | --- | --- |
| Identity and Access | Credentials, verification, sessions, recovery, permission grants, authentication decisions | Customer order pricing, product stock, or payment settlement |
| Customer Management | Customer profile, saved addresses, justified customer preferences, favorites, and customer-owned relationships ([Phase 4.3 proposed schema](../database/customers-employees-branches/README.md)) | Staff roles/branch assignment or authoritative product catalog |
| Organization and Branches | Single-business branch records, employee profiles/history, department/position catalogues, operational branch assignments and hours ([Phase 4.3 proposed schema](../database/customers-employees-branches/README.md)) | Tenant lifecycle or SaaS subscriptions; authorization grants remain Identity-owned |
| Product Catalog | Product/category definitions, media metadata, option groups/values, variant/SKU identity, versioned customization and catalog price inputs, editorial tags, allergen assessments, lifecycle, and branch offering ([Phase 4.4 proposed design](../database/products-customization/README.md)) | Inventory quantities/reservations, recipes, production capacity, actual orderability, order snapshots, promotions/tax/payment/delivery fees |
| Procurement | Suppliers and purchasable supplier-item mappings, supplier quote history, immutable PO revisions, approval decisions, physical receipt/inspection/discrepancy and return records ([Phase 4.5 proposed design](../database/suppliers-procurement/README.md)) | Stock balances/lots/movements, unit catalogue/conversion policy, supplier invoices/payables/settlement, or bypassing Inventory's posting contract |
| Inventory | Ingredient categories/records, unified Ingredient or ProductVariant stock item, shared units/conversions, branch warehouses/locations, lot and quantity-level quality, location balances, immutable movements, reservations/allocations, cost history, transfers, adjustments, counts, waste, reorder and alert state ([Phase 4.6 proposed design](../database/ingredients-inventory/README.md)) | Product marketing/pricing, supplier and PO facts, customer payment, recipe authoring, or Finance journal/settlement |
| Production | Recipe definitions/immutable versions/BOM, production orders/batches/steps, planning snapshots, scheduling/resource allocation, actual work, quality evidence, rework and manufacturing cost facts ([Phase 4.7 proposed design](../database/recipes-production/README.md)) | Product/SKU and price, Ingredient/stock balance/movement/reservation, customer order/payment, payroll or general ledger |
| Sales and Orders | Authenticated cart, server price quote, checkout orchestration/idempotency, order lines and commercial snapshots, commercial changes/cancellations/returns and order history ([Phase 4.8 proposed design](../database/cart-orders-pricing/README.md)) | Identity credentials, raw stock ledger, recipe execution, payment/refund ledger, delivery slot state or provider secrets |
| Finance and Payments | Provider accounts/capabilities, payment attempts/events, immutable financial transactions/allocations, refunds/disputes, settlement/reconciliation, cash collection/custody, and financial reporting facts ([Phase 4.9 proposed design](../database/payments-fulfillment/README.md)) | Order commercial/fulfillment status, provider secrets/raw card data, duplicate Sales obligations, or treating settlement/custody transfer as customer collection |
| Fulfillment | Delivery/pickup serviceability, accepted fee/slot/capacity, reservations, assignment, attempts, proof and handoff ([Phase 4.9 proposed design](../database/payments-fulfillment/README.md)) | Customer credentials, branch employee membership, Production capacity, Inventory movement, or Sales accepted price |
| Marketing and Loyalty | Promotion/coupon rules and use, loyalty program and ledger | Arbitrary order price mutation or unapproved point balance changes |
| Custom Creations | Customer brief, references, quotation revisions/acceptance and custom production coordination | Payment rules or inventory balance mutation |
| Engagement and Support | Reviews, notification preferences/delivery history, support records | Authentication token store or payment provider ledger |
| Content Management | Home sections, banners, collections, single-business brand/feature configuration | Multi-tenant configuration and product stock truth |
| Analytics and Audit | Read/report projections and sensitive-action evidence | Owning operational writes that belong to source domains |

## Shared concepts and ownership rules

1. **Branch is an organizational scope.** Modules may refer to branch identifiers through contracts, but branch membership and staff authorization belong to Organization/Identity.
2. **Product definition and stock are separate.** Catalog owns what a product is; Inventory owns quantities and movement. Catalog may ask Inventory for branch availability through an explicit query/contract.
3. **Price has stages.** Catalog/configuration owns base values and option adjustments; Sales owns the final quote/order snapshot. Finance owns payment evidence. Currency/tax/accounting decisions are open.
4. **Production consumes inventory through a command.** Production owns recipe and batch facts; Inventory owns quantity movements. Do not let production rewrite stock balances directly.
5. **Procurement receives through Inventory.** Procurement owns purchase commitment and supplier reconciliation; accepted goods are posted through Inventory's receipt/movement contract.
6. **Orders coordinate, but do not absorb every domain.** Sales may orchestrate stock, payment, promotion, and fulfillment use cases while source domains retain their invariants.
7. **Audit is cross-cutting, business-owned evidence.** Source modules emit structured audit facts for sensitive actions; Analytics/Audit controls review/report access without becoming a generic transaction logger.
8. **One business, many branches.** Do not introduce `tenantId`, tenant guards, schema-per-tenant, tenant headers, or subscription lifecycle.
9. **Operational membership is not authorization.** An EmployeeBranchAssignment records Organization membership; an Identity UserRoleAssignment grants a role at a scope. A staff action must satisfy both the approved employment/branch eligibility rule and the permission/resource checks. Reporting-manager relationships and job positions do not grant permissions.
10. **Mutable customer addresses are not order history.** Sales/Orders snapshots the delivery details and branch at confirmation; later changes to a saved address/profile do not rewrite a confirmed order. See Phase 4.3 design and Phase 4.8 order modeling.
11. **Catalog price inputs are not accepted order prices.** Catalog versions the variant price and configuration; Sales validates a quote and stores the accepted commercial snapshot. BranchProduct expresses Catalog offering only; Inventory, Production, Branch operations and Fulfillment own the other availability facts. See [Phase 4.4](../database/products-customization/README.md).
12. **A committed purchase order is not stock or settlement.** Procurement preserves supplier terms, immutable order revisions, deliveries, inspection and discrepancies. Inventory owns accepted stock posting, and Finance owns invoice matching, payable, credits/refunds and settlement. See [Phase 4.5](../database/suppliers-procurement/README.md).
13. **Stock is one conserved, auditable ledger.** Inventory owns the quantity projection and immutable movement entries. Procurement, Production, Sales, and Fulfillment use typed idempotent commands; they do not edit balances. Reservations change availability, transfers account for transit, and financial valuation remains subject to Finance review. See [Phase 4.6](../database/ingredients-inventory/README.md).
14. **Production plans and records work; Inventory records physical effects.** Recipe versions and batch inputs/outputs are Production facts, but every issue, return, output and quality reclassification uses Inventory's typed movement/reservation/quality contract. BOM explosion is planning only; consuming a semi-finished item does not also consume its child recipe inputs. See [Phase 4.7](../database/recipes-production/README.md).
15. **Sales owns commercial meaning; peers own operational evidence.** Sales prices from Catalog inputs and snapshots accepted terms. Inventory owns reservation/movement, Production owns capacity/execution, Marketing owns discount eligibility, Finance owns payment/refund/tax, and Fulfillment owns serviceability/handoff. See [Phase 4.8](../database/cart-orders-pricing/README.md).
16. **Finance separates obligation, attempt and money movement.** An order/payment obligation, provider operation attempt, verified capture/collection, refund/dispute, provider settlement and cash custody transfer are distinct records. Only Finance owns financial writes; provider calls are outside local DB transactions and verified facts are immutable. See [Phase 4.9](../database/payments-fulfillment/README.md).
17. **Fulfillment reserves its own capacity through owner contracts.** Branch hours/membership remain Organization-owned; stock reservation remains Inventory-owned; production resource allocation remains Production-owned. Fulfillment coordinates dated slot promises with idempotent owner commands, never silently changes branch, and does not create inventory movements. See [Phase 4.9](../database/payments-fulfillment/fulfillment-domain-architecture.md).

## Boundary decision tests

Before adding a feature to a module, ask:

- Which domain owns the invariant and its writes?
- Which other module needs the result, and can it use a narrow public contract?
- Is the data customer-owned or branch-scoped, and who enforces that scope?
- Which operations must be transactionally consistent or idempotent?
- Can the module be tested without importing another module's internals?

If two modules need to write the same facts, revise the boundary before implementation. Avoid circular ownership and persistence coupling.
