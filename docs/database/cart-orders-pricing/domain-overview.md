# Sales, Cart, Orders, and Pricing Domain

> **Status: PROPOSED design for review.** Phase 4.8 is documentation and logical database design only. No cart/order persistence or behavior is implemented.

## Mission and ownership

Sales owns authenticated customer carts, server-calculated commercial quotes, checkout sessions/attempts, accepted order and line snapshots, commercial adjustments, and order-facing revisions, cancellation/return requests, and lifecycle history. Sales coordinates through typed contracts. Catalog owns Product/ProductVariant, effective price inputs, and versioned option configuration. Inventory owns stock, reservations, lots, movements and balances. Production owns recipes, production orders/batches and capacity. Marketing owns coupon rules/redemption. Finance owns payment/refund/cash evidence, currency/accounting and invoice rules. Fulfillment owns delivery/pickup zones, slots, dispatch and proof. Identity/Customer own User/profile/saved addresses; Organization owns Branch; RBAC owns permissions; Audit owns security review evidence.

| Dependency | Contract/data used by Sales | Authority remains with |
|---|---|---|
| Identity and Authorization | Authenticated actor, permission grants, staff branch scope | Identity/RBAC |
| Customer Management | CustomerProfile and saved-address input | Customer Management |
| Organization/Branch | Selected branch identity/status and branch scope | Organization |
| Product Catalog | Product/Variant, published configuration, effective price history, option snapshots | Catalog |
| Inventory | Availability query, reservation/release/consumption refs, lot allocation | Inventory |
| Production | Recipe/configuration feasibility, capacity and production refs | Production |
| Marketing/Loyalty | Coupon/promotion calculation and idempotent usage claim | Marketing |
| Finance/Payments | Accepted amount/currency, verified payment/refund/cash refs | Finance |
| Fulfillment | Delivery/pickup option, fee, slot, handoff and proof refs | Fulfillment |
| Custom Creations | Accepted custom quote/revision source when approved | Custom Creations; Sales owns resulting order |
| Notifications | Safe order lifecycle event and customer communication request | Notifications |
| Audit | Sensitive-action fact and review reference | Audit; Sales action owner emits facts |
| Analytics | Order/line/quote facts or approved read projection | Analytics; no operational writes |

The contracts are proposed logical boundaries. Finance, Marketing, Fulfillment and Notifications/Audit now have proposed Phase 4.9-4.11 database designs; Analytics remains a roadmap reporting capability rather than a finalized schema. Typed FKs are proposed only for known same-database owner records; external providers use explicit contracts and idempotent correlation rather than a fake FK.

The approved architecture is one business with multiple branches. No tenant key is introduced. Domain modules may share PostgreSQL and use typed FKs, but writes to another owner's facts go through its contract. Public order numbers are for humans and are never authorization credentials.

## Proposed flow

```mermaid
flowchart LR
  U[Authenticated customer] --> C[Cart and choices]
  C --> Q[Immutable PriceQuote]
  Q --> S[CheckoutSession]
  S --> A[CheckoutAttempt and idempotency]
  A --> O[Order and commercial snapshots]
  O --> I[Inventory reservation contract]
  O --> P[Production requirement contract]
  O --> F[Finance payment contract]
  O --> L[Fulfillment contract]
  M[Marketing coupon evaluation] --> Q
  Cat[Catalog versions and price inputs] --> Q
```

## Design rules

1. Authenticated identity is required for cart, checkout, quote retrieval and customer order access (FR-SALES-001 and BR-SALES-001 are APPROVED). Check ownership on every request; UUID secrecy does not authorize access.
2. Ignore client prices, totals, discounts, taxes and payment outcomes. Sales recomputes quotes from server-owned inputs.
3. Cart is customer intent, not an inventory hold. Quote, checkout and confirmed order are distinct facts. Expiry and quantity values remain open.
4. Confirmation snapshots commercial facts. Amendments, reversals and adjustments preserve history; Catalog edits never rewrite an accepted order.
5. Commercial, payment, production, inventory, fulfillment, cancellation, return and refund states are separate dimensions with separate owners.
6. Exact decimal `numeric` and an explicit currency are proposed. Precision, scale, tax and rounding are blocked by OQ-FIN-001/002.
7. Do not duplicate Catalog, stock movement/reservation, recipe execution, payment/refund, delivery slot or central audit data.

Traceability: FR-SALES-001..007, FR-CAT-004/005/008/009, BR-SALES-001..005, BR-PRC-001..009 and associated Inventory, Production, Finance and Fulfillment requirements. Source classifications are retained in [traceability](requirements-traceability.md); unresolved choices are in [open decisions](open-decisions.md).
