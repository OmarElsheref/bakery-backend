# Domain ERD partitions

The complete design is partitioned by existing domain diagrams; no original entity definitions were silently removed. Each partition links to its phase source. The cross-domain relationship registry is the canonical edge index and records cardinality, duplicate assertions, and cross-owner references.

| Partition | Source ERD |
|---|---|
| [Identity and Authorization](./01-identity-authorization.md) | [Phase ERD](../../identity-authorization/identity-authorization-erd.md) |
| [Customers, Employees and Branches](./02-customers-employees-branches.md) | [Phase ERD](../../customers-employees-branches/customers-employees-branches-erd.md) |
| [Products and Customization](./03-products-customization.md) | [Phase ERD](../../products-customization/products-customization-erd.md) |
| [Suppliers and Procurement](./04-suppliers-procurement.md) | [Phase ERD](../../suppliers-procurement/suppliers-procurement-erd.md) |
| [Ingredients and Inventory](./05-ingredients-inventory.md) | [Phase ERD](../../ingredients-inventory/ingredients-inventory-erd.md) |
| [Recipes and Production](./06-recipes-production.md) | [Phase ERD](../../recipes-production/recipes-production-erd.md) |
| [Cart, Orders and Pricing](./07-cart-orders-pricing.md) | [Phase ERD](../../cart-orders-pricing/cart-orders-pricing-erd.md) |
| [Payments, Fulfillment and Cash](./08-payments-fulfillment.md) | [Phase ERD](../../payments-fulfillment/payments-fulfillment-erd.md) |
| [Marketing, Promotions and Loyalty](./09-marketing-loyalty.md) | [Phase ERD](../../marketing-loyalty/marketing-loyalty-erd.md) |
| [Content, Engagement and Infrastructure](./10-content-notifications-audit.md) | [Phase ERD](../../content-notifications-audit/content-notifications-audit-erd.md) |

The existing source diagrams provide 58 Mermaid ERD blocks across the domains. See [master ERD and high-level domain graph](../master-database-erd.md) and [relationship registry](../relationship-registry.md). These remain proposed logical diagrams, not executed schema.
