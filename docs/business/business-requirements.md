# Business Requirements and Domain Analysis

## 1. Objective

Define the business context and the boundaries for future design and implementation of The Batter Half & Co. This document records the owner's explicit decisions separately from screen-derived requirements and recommendations. It is not a database schema or an implementation specification for an already-existing business API.

## 2. Approved business decisions

| ID | Classification | Decision |
| --- | --- | --- |
| DEC-001 | APPROVED | The customer-facing project brand is **The Batter Half & Co.** |
| DEC-002 | APPROVED | The operating model is one business with multiple branches. It is not a multi-tenant SaaS product. |
| DEC-003 | APPROVED | The product includes a customer-facing application and a full Admin Dashboard. |
| DEC-004 | APPROVED | Guests may browse public content and products only. |
| DEC-005 | APPROVED | Authentication is required for shopping cart operations, checkout, orders, favorites, and loyalty features. |
| DEC-006 | APPROVED | Inventory scope is full: ingredients and raw materials, recipes, finished products, purchasing, and production are included in the business direction. Detailed policies remain proposals until accepted. |
| DEC-007 | APPROVED | The business must support cash and online payments. Provider, capture timing, settlement, refunds, and accounting policies remain unresolved. |
| DEC-008 | APPROVED | The nine customer screens listed in [screen mapping](screen-requirements-mapping.md) are all customer designs available at this stage. No additional screen design is assumed. |
| DEC-009 | APPROVED | API messages retain the existing English/Arabic `LocalizedMessage` contract. |
| DEC-010 | APPROVED | Existing URI-based API versioning and response conventions are preserved. |

EGP is a **PROPOSED** initial operating currency, not a confirmed tax, invoicing, or accounting decision. See [OQ-FIN-001 in the open questions register](open-questions.md).

## 3. Design-derived requirements

The supplied customer screen descriptions directly support the following customer-facing capabilities. They do not specify every validation rule, error state, backend status, or visual control.

| Requirement group | Classification | Source and scope |
| --- | --- | --- |
| Registration and sign in | DESIGN_DERIVED | Name, email, phone, password, confirmation, terms/privacy acceptance; sign in by email or phone; remember-me option |
| Password recovery | DESIGN_DERIVED | Recovery through email, check-inbox guidance, resend action with cooldown, and reset instructions |
| Guest prompts | DESIGN_DERIVED | Guest browsing and prompts to authenticate when a protected feature is requested |
| Home | DESIGN_DERIVED | Greeting, selected branch, seasonal banners, categories, best sellers, curated gift boxes, custom-creation quote requests, promotions/coupons, cart count, notification indicators |
| Catalog | DESIGN_DERIVED | Search, categories, pagination, sort/filter affordances, product cards, rating/review counts, badges, availability, customizability, eggless availability, favorites |
| Product details | DESIGN_DERIVED | Product images and description, ratings, preparation time, characteristics, configurable size/servings and fillings, paid add-ons, inscription, notes, quantity, dynamic price, add to basket |
| Reference product example | DESIGN_DERIVED | A cake example shows an included 6-inch size, price adjustments for 8/10 inches, filling and add-on prices, and a 32-character inscription limit. Values are illustration data, not global rules. |

## 4. Assumptions and proposals

The following must not be represented as owner-approved business policy unless the owner accepts it:

1. The detailed Admin Dashboard screens, branch workflows, and approval thresholds.
2. Authentication implementation details, verification channels, token/session lifetimes, password composition/rotation, and account lockout behavior.
3. Role definitions, permission names, ownership policies, and employee onboarding.
4. Product option schemas, pricing precedence, tax treatment, inventory reservation, costing methods, recipe lifecycle, and order state models.
5. Payment provider, capture/refund policy, delivery carrier, notifications, reviews, coupon stacking, loyalty earn/redeem ratios, and data retention.
6. Performance, uptime, capacity, recovery-point, and recovery-time targets.

Recommendations and open choices are captured in the [business rules](business-rules.md), [open questions](open-questions.md), and [architecture decision record](../decisions/001-single-business-architecture.md).

## 5. Requirement identification and traceability

The functional register assigns a unique `FR-*` identifier to each scoped functional requirement. Non-functional requirements use `NFR-*`; screens use `SCR-*`; workflows use `WF-*`; business rules use `BR-*`; and owner decisions use `DEC-*`. Open questions use `OQ-*`.

Traceability is maintained in both directions:

- Screen mapping points from each supplied screen to functional requirements.
- Business rules cite the functional requirements they constrain.
- Workflows cite relevant requirements, rules, and unresolved questions.
- The roadmap lists the requirements/domains its deliverables must satisfy.
- Open questions identify the domains and roadmap phases affected by an answer.

An identifier is not a promise that a feature exists. It is a stable reference to a requirement and its classification.

## 6. Domain inventory

| Domain | Scope | Baseline classification |
| --- | --- | --- |
| Identity and Access | Authentication, users, roles, permissions, sessions, recovery | Protected feature access is APPROVED; detailed mechanism is PROPOSED/TBD |
| Customer Management | Profiles, addresses, favorites, preferences | Favorites are DESIGN_DERIVED; remaining detail is PROPOSED |
| Organization | Branches, employees, hours, branch settings | Multi-branch organization is APPROVED; detailed policy is PROPOSED |
| Product Catalog | Categories, products, media, collections, tags, option groups, add-ons, availability | Customer catalog/detail needs are DESIGN_DERIVED; management model is PROPOSED |
| Procurement | Suppliers, purchase orders, receipts, pricing/history | PROPOSED |
| Inventory | Raw materials, finished stock, locations, units, batches, expiry, movements, reservations, transfers, waste, adjustments, alerts | Full inventory capability is APPROVED; policies are PROPOSED/TBD |
| Production | Recipes/versions, consumption, output, waste, costs, made-to-order | Domain scope is APPROVED; detailed mechanics are PROPOSED/TBD |
| Sales | Cart, customizations, pricing, checkout, orders, history, cancellation/returns | Authentication gate is APPROVED; detailed lifecycle is PROPOSED/TBD |
| Finance | Cash/online payments, transactions, refunds, invoices, expenses/reports | Payment method support is APPROVED; financial policy is PROPOSED/TBD |
| Fulfillment | Delivery, pickup, zones, fees, slots, tracking, branch capacity | PROPOSED |
| Marketing | Offers, coupons, eligibility, use, loyalty, tiers/rewards/ledger | Promotions appear DESIGN_DERIVED; eligibility and loyalty rules are PROPOSED/TBD |
| Custom Creations | Cake requests, requirements, attachments, quotations, acceptance, deposits, production | Quote request is DESIGN_DERIVED; operational policy is PROPOSED/TBD |
| Engagement | Reviews, ratings, notifications, customer support | Ratings and notification indicators are DESIGN_DERIVED; detailed policy is PROPOSED |
| Content Management | Home sections, banners, collections, brand and feature configuration | Customer home needs are DESIGN_DERIVED; administration is PROPOSED |
| Analytics and Audit | Sales/stock/production/cost/profit/customer reports and activity history | PROPOSED; audit controls are recommended NFRs |

## 7. Out of scope for this phase

No controllers, services, DTOs, persistence models, migrations, seed data, guards, roles, permissions, payment clients, UI, or business behavior are created by this phase. PostgreSQL and Prisma remain future roadmap items. No tenant ID, tenant middleware, tenant isolation, or SaaS subscription capability is to be introduced.
