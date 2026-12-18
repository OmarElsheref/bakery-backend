# Cross-domain relationships and integration contracts

## Relationship types

| Type | Example | Meaning |
|---|---|---|
| Same-domain FK | Order to OrderItem | Owner enforces lifecycle, FK and transaction invariants. |
| Cross-domain typed reference | Catalog ProductVariant in Sales OrderItem | A later physical FK may be selected after migration order and owner review; Sales snapshots accepted commercial facts. |
| Application command | Custom quotation acceptance calls Sales conversion | Called owner validates the actor, state, scope and idempotency key. |
| Event/outbox | Sales order commit emits DomainEventOutbox | Event intent is written atomically with the source state; consumers deduplicate. |
| Read projection/query | Report reads Finance and Sales facts | Access and freshness are explicit; projections do not become new authority. |
| Deliberate non-FK | AuditEvent resource kind/UUID | Audit history can outlive a source row and cannot use an arbitrary polymorphic FK. |

## High-impact cross-domain relationships

| Source owner | Target owner | Canonical relationship or contract | Invariant |
|---|---|---|---|
| Identity | Organization | Employee User identity and user role assignment | Membership is not permission; effective action needs both employment eligibility and RBAC/resource authorization. |
| Customer Management | Identity / Organization | CustomerProfile to User; preferred Branch | Customer profile is one-to-one with User; saved address is not an order snapshot. |
| Catalog | Organization / Inventory | BranchProduct offering; Inventory availability query | Catalog offering does not prove stock, production capacity, or delivery serviceability. |
| Procurement | Inventory / Finance | Receipt posting command; invoice/credit references | Accepted goods enter stock only through Inventory; Finance owns payable and settlement facts. |
| Production | Catalog / Inventory / Organization | Versioned product/recipe refs; stock movement commands; branch/resource scope | Recipe plans are not stock movements; Inventory owns physical quantities. |
| Sales | Catalog / Inventory / Production / Marketing / Finance / Fulfillment | Pricing and checkout contracts | Sales owns accepted order totals; peers own their ledgers and operational status. |
| Finance | Sales / Identity / Organization | Payment obligation, actor/scope, verified transaction allocation | Provider callback is verified before immutable financial fact; order status is not payment status. |
| Fulfillment | Organization / Inventory / Production / Sales | Serviceability and owner reservations | Fulfillment promises are not stock/production mutations and cannot silently switch branch. |
| Marketing | Sales / Identity | Eligibility response and consent check | Sales snapshots accepted discount; campaign membership is not marketing consent. |
| Custom Creations | Sales / Production / Inventory / Finance | Exact quote acceptance; Sales conversion; feasibility evidence | Acceptance may request one pending Sales order; only owner policies authorize payment, reservation, or production release. |
| Content | Catalog / Marketing / Files | Typed display targets and media references | Content does not copy price, stock, promotion eligibility, or file authorization. |
| Engagement | Customer / Sales / Finance / Files | Customer-owned favorites/reviews/tickets and typed related references | Reviews do not prove eligibility until policy is approved; support cannot mutate peer-owned records. |
| Notifications | Identity / domain event owners | Consent/purpose evaluation and recipient delivery | Preference does not replace UserConsent; queued and provider-accepted states are not delivery proof. |
| All action owners | Audit / Reliability | Minimized AuditEvent and DomainEventOutbox intent | Audit and outbox are written by source owner within the source transaction where required. |

## Cross-domain integration diagrams

These show proposed application contracts and transaction coordination. Arrows are not permission for direct cross-domain table writes. External provider calls are outside local database transactions; resulting evidence is verified and reconciled.

### Checkout and order confirmation

```mermaid
flowchart LR
  Customer --> SalesQuote[Sales quote and authoritative total]
  Catalog --> SalesQuote
  Marketing --> SalesQuote
  SalesQuote --> StockCheck[Inventory availability and reservation command]
  SalesQuote --> CapacityCheck[Production capacity command when required]
  StockCheck --> Checkout[Sales checkout transaction]
  CapacityCheck --> Checkout
  Checkout --> OrderSnapshot[Sales order and immutable line snapshots]
  Checkout --> Outbox[Transactional outbox intent]
  OrderSnapshot --> Finance[Finance payment obligation]
  Finance --> Provider[External payment provider]
  Provider --> Verify[Finance verifies and deduplicates callback]
  Verify --> Allocation[Finance payment allocation]
  Allocation --> SalesConfirmation[Sales order transition]
  Outbox --> Notifications[Notifications delivery attempts]
```

### Procurement, inventory, and production

```mermaid
flowchart LR
  Supplier --> PO[Procurement purchase order revision]
  PO --> Receipt[Procurement receipt and inspection evidence]
  Receipt --> Post[Inventory owner posting command]
  Post --> Lot[Inventory lot, movement, and balance projection]
  Recipe[Released Production recipe version] --> Batch[Production batch]
  Lot --> Consume[Inventory consumption command]
  Batch --> Consume
  Consume --> Output[Production output evidence]
  Output --> StockOutput[Inventory output movement]
  StockOutput --> Availability[Inventory availability query]
  Availability --> Sales[Sales promise and order snapshot]
```

### Custom quotation to order

```mermaid
flowchart LR
  Customer --> Request[Custom request version]
  Request --> Feasibility[Production and Inventory feasibility assessments]
  Feasibility --> Quote[Custom quotation version]
  Quote --> Acceptance[Customer accepts exact version]
  Acceptance --> Convert[Sales idempotent conversion command]
  Convert --> PendingOrder[Pending/unconfirmed Sales order]
  PendingOrder --> Deposit[Finance payment obligation and allocation]
  Deposit --> Confirm[Sales confirmation under approved policy]
  Confirm --> Capacity[Production capacity and work order]
  Capacity --> Stock[Inventory reservations and movements]
```

### Shared files, audit, and reliable events

```mermaid
flowchart LR
  Domain[Owning business domain] --> Attachment[Typed domain attachment]
  Attachment --> File[File and FileVersion metadata]
  File --> Scan[Scan and access lifecycle]
  Domain --> Audit[Minimized business AuditEvent]
  Domain --> Outbox[DomainEventOutbox intent]
  Outbox --> Delivery[Outbox delivery attempt and lease]
  Delivery --> Consumer[Idempotent consumer]
  Consumer --> Notify[Notifications or other owner command]
  Identity[Identity consent and authorization] --> Scan
  Identity --> Notify
```

## Physical FK decisions

Same-domain relationships should normally be database-enforced. Cross-domain FKs are proposed only where a stable same-database owner target and deletion lifecycle are understood. Source-specific designs sometimes use application contracts instead. Phase 5 must select the physical enforcement strategy per relation; it must not weaken customer ownership or branch scope. The [relationship registry](relationship-registry.md) records each drawn edge.
