# Proposed Module Dependencies

This document defines dependency direction for the future modular monolith. It does not describe existing feature-module imports: no business modules exist yet.

## High-level dependency map

```mermaid
flowchart TD
  Identity[Identity and Access] --> Organization[Organization and Branches]
  Customer[Customer Management] --> Identity
  Catalog[Product Catalog] --> Organization
  Procurement[Procurement] --> Inventory[Inventory]
  Production[Production] --> Inventory
  Production --> Catalog
  Production --> Organization
  Production --> Identity
  Sales[Sales and Orders] --> Identity
  Sales --> Customer
  Sales --> Catalog
  Sales --> Inventory
  Sales --> Production
  Sales --> Marketing[Marketing and Loyalty]
  Sales --> Finance[Finance and Payments]
  Sales --> Fulfillment[Fulfillment]
  Sales --> Reliability[Reliability Infrastructure]
  Finance --> Identity
  Finance --> Organization
  Finance --> Reliability
  Fulfillment --> Organization
  Fulfillment --> Identity
  Fulfillment --> Inventory
  Fulfillment --> Production
  Custom[Custom Creations] --> Sales
  Custom --> Production
  Custom --> Inventory
  Custom --> Reliability
  Content[Content Management] --> Catalog
  Content --> Marketing
  Content --> Organization
  Content --> Files[File Metadata]
  Content --> Reliability
  Engagement[Engagement and Support] --> Customer
  Engagement --> Sales
  Engagement --> Finance
  Engagement --> Files
  Engagement --> Reliability
  Notifications[Notifications] --> Identity
  Notifications --> Reliability[Reliability Infrastructure]
  Audit[Business Audit] --> Reliability
  Configuration[Settings and Data Lifecycle] --> Identity
  Files --> Identity
  Analytics[Analytics and Audit] --> Sales
  Analytics --> Inventory
  Analytics --> Finance
  Shared[Common Technical Core] -. contracts only .-> Identity
  Shared -. contracts only .-> Sales
  Shared -. contracts only .-> Inventory
```

Arrows mean “may depend on a public application/domain contract or read model,” not “may import another module's entities/repositories.” The diagram is a starting proposal to be refined alongside use cases.

The [Phase 4.3 data design](../database/customers-employees-branches/README.md) clarifies that Organization owns employee branch membership while Identity owns `UserRoleAssignment`. Effective branch authorization needs both facts, but does not justify direct cross-module repository reads or circular Nest module imports. A future authorization/application coordinator should use narrow contracts or a reviewed same-database read boundary, with the use-case owner and transaction direction documented before implementation. CustomerProfile and EmployeeProfile each reference the Phase 4.2 User without copying its authentication data.

The [Phase 4.4 Catalog design](../database/products-customization/README.md) keeps Product, variants, configuration and catalog price history inside Catalog, while Branch remains Organization-owned. Sales consumes a quote/read contract and owns accepted cart/order snapshots; Inventory owns stock, Recipes own composition, Production owns capacity, and Fulfillment owns serviceability. These dependencies are contracts/projections, not direct repository imports or shared-write permissions.

The [Phase 4.5 Procurement design](../database/suppliers-procurement/README.md) has Procurement coordinate with Inventory for idempotent receipt posting and with Finance for invoice/credit/settlement references. Organization owns Branch; Identity owns `UserRoleAssignment`; Procurement may not update inventory balances or Finance ledgers. [Phase 4.6](../database/ingredients-inventory/README.md) now proposes the authoritative Ingredient, UOM, StockLocation, InventoryLot, balance, movement and receipt contract. Production, order and Finance FK targets remain future schemas; these dependencies are contracts, not direct repository imports or shared writes.

The [Phase 4.7 Recipes and Production design](../database/recipes-production/README.md) assigns recipe/version/BOM, order/batch and execution facts to Production. Production reads Catalog versions/variants and Organization/Identity scope through contracts, and asks Inventory to reserve/consume/post output; Inventory alone owns stock movements and quality-state quantities. Phase 4.8 now supplies a proposed Sales order-line target; Custom Creations remains a typed future source. Scheduling reservations and stock reservations require a coordinating use case with idempotent recovery, not cross-module table writes.

The [Phase 4.8 Sales design](../database/cart-orders-pricing/README.md) proposes Sales-owned Cart, PriceQuote, CheckoutSession/Attempt, Order and commercial history. Sales depends on public contracts/read models for Catalog, Inventory, Production, Marketing, Finance and Fulfillment; each owner retains its write model. Custom Creations may initiate conversion through a Sales-owned command carrying its typed accepted quote reference, avoiding a bidirectional module import. Sales' transactional outbox records publication intent in the same local transaction; no broker is implied.

The [Phase 4.9 Payments/Fulfillment design](../database/payments-fulfillment/README.md) defines Finance-owned provider attempts, verified payment/refund/cash facts and Fulfillment-owned slot/capacity/assignment/handoff records. Finance consumes typed Sales obligations and emits verified financial references; Fulfillment consumes accepted Sales order/quote facts and coordinates with Organization, Inventory and Production. Neither module writes another owner's repositories. Shared IdempotencyKey and the DomainEventOutbox convention are reused; no event broker, provider integration or distributed transaction is implied.

The [Phase 4.10 Marketing/Loyalty design](../database/marketing-loyalty/README.md) defines versioned promotion and coupon eligibility, usage reservations, loyalty points, and conditional gift-card concepts. Sales may call a Marketing application contract while pricing a quote; Marketing use/earn/reversal workflows consume stable Sales/Finance owner events or explicitly reviewed read contracts, without importing Sales repositories or creating a reverse Nest-module dependency. Sales retains all accepted discount arithmetic and price snapshots. Identity remains the consent/RBAC owner; Catalog and Inventory remain reward product/stock owners; Finance remains provider payment/refund owner. Any future gift-card tender must use a reviewed Finance contract and is blocked pending legal/financial decisions. No event broker, payment provider, or runtime capability is implied.

The [Phase 4.11 design](../database/content-notifications-audit/README.md) extends the same contract boundaries. Custom Creations owns brief/quotation evidence and requests conversion through a Sales-owned command; Inventory and Production independently own feasibility, capacity, and stock decisions. Content reads Catalog/Marketing/Organization facts through public contracts and attaches media through File metadata without owning product or promotion state. Customer Engagement owns favorites, reviews, and support cases; support can request an authorized action from the relevant source owner but cannot change its order or payment rows. Notifications consumes approved owner events and Identity consent decisions, while delivery adapters remain behind application contracts. Each attachment owner keeps a typed File FK; File metadata does not own business visibility. Action owners emit minimized audit facts and local outbox intent; settings and retention metadata do not override domain policy or authorize deletion. These are proposed directions, not module imports, provider integrations, a worker, or a broker.

## Dependency rules

1. **No circular imports between business modules.** If two modules need each other's operations, extract the business orchestration to one use case or define a narrow event/contract direction.
2. **One owner per write model.** A module may not directly mutate another module's persistence records. Use a command/application service owned by that module.
3. **Keep shared core technical.** `common/` may contain localized-message types, request context, error contracts, and technical utilities. It must not become a dumping ground for catalog/order/inventory policies.
4. **Do not build a distributed system.** In-process module contracts and same-database transactions are the default until a proven need says otherwise.
5. **Cross-module reads should be explicit.** Use a query contract or carefully owned projection; do not reach into another module's repository from a controller.
6. **Transactions have a use-case owner.** The coordinator defines atomic writes and recovery. External provider effects need idempotency and reconciliation, not an assumed database rollback.
7. **Branch and customer scopes are enforced at boundaries.** The called module validates actor/resource scope; upstream validation alone is insufficient.
8. **Analytics is read-oriented.** Reports consume approved facts/projections and must not be the source of operational writes.
9. **Audit is emitted by the action owner.** The module that knows the action and domain reason emits a safe audit fact; consumers control visibility/retention.
10. **Adapters point inward.** Prisma, payment, email/SMS, media, and delivery adapters implement interfaces owned by application/domain use cases. Provider types must not leak into business contracts.
11. **Price and value use one source owner.** Marketing eligibility cannot write Sales price components; points and conditional gift-card value use separate owner ledgers, and any approved gift-card tender coordinates with Finance through typed idempotent contracts.

## Suggested collaboration patterns

| Situation | Preferred pattern | Avoid |
| --- | --- | --- |
| Checkout needs branch availability | Sales calls an Inventory/Catalog query contract; final reservation is an Inventory command | Direct query/update of stock tables from the controller |
| Finance collects an order payment | Sales sends a typed obligation request; Finance performs provider attempt, verifies event and emits immutable transaction/allocation facts | Sales storing provider callbacks or Finance rewriting Order status |
| Fulfillment promises a slot | Fulfillment validates branch hours/capacity and invokes Inventory/Production owner commands idempotently | One global capacity counter, direct stock/production writes, or holding locks across modules |
| Cash leaves a delivery agent | Finance appends a custody handover/movement linked to the original CashCollection | Recording the handover as another customer payment |
| Order requires payment initiation | Sales invokes a Finance application contract; Finance owns provider attempt and callback state | Payment state embedded in an unbounded order status enum |
| Coupon changes the quote | Sales requests a discount calculation/validation from Marketing and stores the applied result in the order snapshot | Client-submitted discount or direct coupon-counter mutation from UI/API code |
| Production consumes ingredients | Production posts planned/actual consumption through Inventory's movement contract under a transaction strategy | Production changing inventory balances itself |
| Goods arrive from supplier | Procurement records receipt context and Inventory owns accepted stock posting | Receipt code that increments a balance without a movement/audit record |
| Reports combine domains | Read projection or approved query contract with documented freshness | Cross-domain repository joins scattered across controllers |
| Custom quote acceptance creates an order | Custom Creations calls one Sales-owned idempotent conversion command with the exact accepted quotation version | Creating an Order row in Custom Creations or treating acceptance as production release |
| A source action needs notification | Source owner commits state and outbox intent; Notifications resolves recipient/purpose/consent and records delivery attempts | Sending before commit, trusting a queued status as delivered, or treating preferences as legal consent |
| A domain attaches a file | Owning domain stores its typed File association and requests a scoped access decision | Generic owner_type/owner_id association or treating a File UUID as a public URL |
| Sensitive business action needs evidence | Action owner emits a minimized AuditEvent with correlation and safe typed references | Treating request logs or full object snapshots as the audit record |

## Dependency review checklist

Use the Phase 4.12 [database dependency graph](../database/final-review/database-dependency-graph.md) together with this module graph. It distinguishes FK ordering from runtime contracts, transaction coordination, and event dependencies; the canonical review remains proposed pending owner approval.

For each proposed Nest module import, document the dependency direction, exported application contract, data ownership, transaction needs, branch/customer authorization, and test boundary. Reject imports that create a cycle or expose persistence internals. No module dependency graph should be treated as final until the database and use cases are reviewed in later phases.
