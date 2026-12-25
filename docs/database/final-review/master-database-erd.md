# Master database ERD

## Foundation approval overlay

The diagrams below remain a proposed logical cross-domain ERD. Phase 5.6.1 owner approval covers only the eight-model foundation subgraph: User, UserIdentifier, UserCredential, Role, Permission, RolePermission, UserRoleAssignment and Branch, with the relationships/actions listed in the [final foundation specification](foundation-schema-final-specification.md). It does not approve all diagram associations or other model groups and does not authorize executable schema or migration work.

The full logical ERD is partitioned into ten readable domain diagrams because a single 327-entity drawing would not be practical to inspect or render. The [relationship registry](relationship-registry.md) is the canonical edge index and includes all documented relationships, cardinality notation, and source links.

## High-level domain relationship graph

```mermaid
flowchart LR
  Identity[Identity and Access] --> Organization[Customers, Employees and Branches]
  Identity --> Customer[Customer Management]
  Catalog[Product Catalog] --> Organization
  Procurement[Procurement] --> Inventory[Inventory]
  Production[Recipes and Production] --> Catalog
  Production --> Inventory
  Production --> Organization
  Sales[Cart, Orders and Pricing] --> Identity
  Sales --> Customer
  Sales --> Catalog
  Sales --> Inventory
  Sales --> Production
  Sales --> Marketing[Marketing and Loyalty]
  Sales --> Finance[Payments and Cash]
  Sales --> Fulfillment
  Fulfillment --> Organization
  Fulfillment --> Inventory
  Fulfillment --> Production
  Custom[Custom Creations] --> Sales
  Custom --> Production
  Content[Content Management] --> Catalog
  Content --> Marketing
  Content --> Files[File Metadata]
  Engagement[Reviews and Support] --> Customer
  Engagement --> Sales
  Notifications[Notifications] --> Identity
  Notifications --> Reliability[Outbox and Job Tracking]
  Domains[Action-owning domains] --> Audit[Business Audit]
  Domains --> Reliability
  Configuration[Settings and Privacy] --> Identity
  Files --> Identity
```

Arrows denote a proposed read/application contract or association direction. They do not authorize direct repository access or cross-domain writes. Module dependency direction and FK dependency are distinct; see the [database dependency graph](database-dependency-graph.md).

## Complete logical coverage

The following partitions together contain the Mermaid relationship diagrams found in all current phase ERD files:

- [Identity and Authorization](domain-erds/01-identity-authorization.md)
- [Customers, Employees and Branches](domain-erds/02-customers-employees-branches.md)
- [Products and Customization](domain-erds/03-products-customization.md)
- [Suppliers and Procurement](domain-erds/04-suppliers-procurement.md)
- [Ingredients and Inventory](domain-erds/05-ingredients-inventory.md)
- [Recipes and Production](domain-erds/06-recipes-production.md)
- [Cart, Orders and Pricing](domain-erds/07-cart-orders-pricing.md)
- [Payments, Fulfillment and Cash](domain-erds/08-payments-fulfillment.md)
- [Marketing, Promotions and Loyalty](domain-erds/09-marketing-loyalty.md)
- [Content, Engagement and Infrastructure](domain-erds/10-content-notifications-audit.md)

## Completeness and status

The source diagrams contain 589 edge occurrences and 580 unique endpoint/cardinality/meaning assertions after duplicate assertions are grouped. External owner targets and intentional non-FK resource references are retained. ERDs are proposed conceptual/logical diagrams. The existence of a drawn edge does not mean its FK, transaction, or migration order has been approved.
