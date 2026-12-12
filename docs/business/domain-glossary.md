# Domain Glossary

Terms below provide a shared vocabulary for product, engineering, operations, and finance discussions. Definitions marked as proposed should be confirmed before they become data-model or API contracts.

| Term | Working definition | Notes / classification |
| --- | --- | --- |
| The Batter Half & Co. | Approved customer-facing business brand. | DEC-001; distinct from the technical service name. |
| Business | The single legal/operating business that owns the branch network. | One business; not a SaaS tenant. |
| Branch | A physical or operational location of the one business. | Branch-specific policies are mostly proposed. |
| Customer Application | Customer-facing product for browsing and shopping. | Product feature approved; implementation absent. |
| Admin Dashboard | Staff-facing administration product. | In scope; detailed screen designs unavailable. |
| Guest | Unauthenticated visitor who can browse public content/products. | Not a persisted authorization role. |
| Customer | Authenticated end user with access to own protected features/resources. | Ownership checks proposed. |
| Employee | Staff identity assigned one or more proposed roles/scopes. | HR model and lifecycle TBD. |
| Product | A saleable catalog definition with descriptions, media, and potentially options. | Current data model not implemented. |
| Product option group | A configurable set of choices attached to a product (e.g., size or filling). | Requiredness and cardinality TBD. |
| Option value | One selectable value in an option group. | May carry price/production effects when approved. |
| Add-on | An optional purchasable product customization. | Pricing basis per item/order is TBD. |
| Product availability | Whether a product can be sold in a particular context/time. | May differ by branch; source and policy TBD. |
| Starting price | A public baseline price before selected options or other adjustments. | Must not be treated as the final checkout total. |
| Price snapshot | The server-calculated commercial values preserved with an order. | Recommended to retain historical order meaning. |
| Cart | A customer's pre-checkout collection of intended lines/customizations. | Protected feature; expiry and branch context TBD. |
| Order | A confirmed customer purchase/request tracked independently from payment state. | Exact state machine TBD. |
| Payment transaction | A cash/provider attempt or verified movement of funds associated with an order. | Separate lifecycle from order. |
| Reservation | A temporary or committed allocation that reduces stock available to others. | Timing, expiry, and release rules TBD. |
| Ingredient | A consumable food input used by a recipe/production operation. | Inventory scope approved. |
| Raw material | Ingredient, packaging, or other input tracked as inventory. | Exact material taxonomy proposed. |
| Finished product | Saleable prepared output that may be held in stock. | Ready-made vs made-to-order behavior TBD. |
| Stock location | A warehouse, kitchen, display, or other place within a branch where stock is tracked. | Location model proposed. |
| Stock batch/lot | A traceable quantity group with receipt/source and possibly expiry details. | Expiry tracking needed where applicable. |
| Stock movement | An auditable change in quantity/location/reason. | Movement ledger recommended. |
| FEFO | First Expired, First Out: consume eligible batches with the earliest expiry first. | Proposed policy for perishable stock. |
| Purchase order | A request/commitment to buy supplier items and quantities. | Approval flow TBD. |
| Goods receipt | The record of items/quantities accepted from a supplier. | Must reconcile to order and update inventory. |
| Recipe | A versioned definition of ingredients, quantities, units, and expected yield. | Detailed versioning policy TBD. |
| Production batch | A bounded production run with inputs, output, yield, and waste. | Proposed aggregate. |
| Made-to-order | Product manufactured after/for a specific customer order. | Scheduling and stock model TBD. |
| Yield | Expected or actual amount of finished output from a recipe/batch. | Variance capture proposed. |
| Waste / spoilage | Stock lost or discarded for a recorded operational reason. | Distinct from ordinary consumption and adjustment. |
| Coupon | A rule-bound discount code or offer. | Eligibility, stacking, and usage limits TBD. |
| Loyalty ledger | Append-oriented record of points earned, redeemed, expired, or adjusted. | Avoid balance-only mutation. |
| Custom creation | Customer-requested cake/creation outside a standard product configuration. | Initial quote request is screen-derived. |
| Quotation | A priced proposal for a custom creation, awaiting acceptance/expiry. | Validity and deposit rules TBD. |
| Fulfillment | Delivery or pickup handoff of an order. | Modes/processes beyond customer screens are proposed. |
| Delivery zone | Geographic service area used to determine delivery eligibility/fees. | Boundaries, pricing, and provider TBD. |
| RBAC | Role-Based Access Control mapping roles to granular permissions. | Dynamic RBAC is proposed, not implemented. |
| Branch scope | The subset of branches/locations an employee may access. | Must be enforced server-side. |
| Tenant | An isolated customer/account in a multi-tenant SaaS system. | Explicitly out of scope; do not add tenant IDs. |
| Idempotency | Repeated submission of the same operation does not duplicate its business effect. | Recommended for checkout, payment callbacks, refunds, and movements. |
| Audit event | A record of a sensitive business/access action and its actor/context. | Separate from operational logs. |
| EGP | Egyptian pound. | Proposed initial currency only; tax/accounting details remain open. |
| LocalizedMessage | Existing API contract with required `en` and `ar` strings. | Verified infrastructure contract. |
