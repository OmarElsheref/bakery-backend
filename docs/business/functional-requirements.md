# Functional Requirements Register

This is the canonical register of functional `FR-*` identifiers. Each row has one classification. PROPOSED and TBD items are design inputs, not approved acceptance criteria. A requirement describing a customer screen does not claim that a visual mockup has been independently inspected.

## Identity and Access

| ID | Class | Requirement |
| --- | --- | --- |
| FR-ID-001 | DESIGN_DERIVED | The registration experience collects full name, email, phone number, password, password confirmation, and acceptance of Terms of Service and Privacy Policy. |
| FR-ID-002 | DESIGN_DERIVED | A customer can sign in using an email address or phone number and password; the screen includes a Remember Me choice. |
| FR-ID-003 | DESIGN_DERIVED | A customer can request password recovery by email, see check-your-inbox guidance, and request another instruction after a cooldown. |
| FR-ID-004 | APPROVED | Authentication is required before cart operations, checkout, order access, favorites, and loyalty operations. |
| FR-ID-005 | APPROVED | A guest is an unauthenticated visitor, not a persisted authorization role; guests may browse public content and products only. |
| FR-ID-006 | PROPOSED | Authentication should distinguish verified/unverified contact channels and use revocable server-tracked sessions or an equivalently reviewed session design. Verification method and lifetime are open. |
| FR-ID-007 | TBD | Email/phone verification policy, password policy, session expiry/rotation, Remember Me duration, recovery token expiry, and terms/privacy versioning must be decided before the corresponding identity schema and security behavior are finalized. |

## Customer Management

| ID | Class | Requirement |
| --- | --- | --- |
| FR-CUS-001 | PROPOSED | Maintain a customer profile linked to authenticated identity with the minimum personal data needed by accepted journeys. |
| FR-CUS-002 | PROPOSED | Support multiple customer delivery addresses with a default-selection policy and ownership enforcement. |
| FR-CUS-003 | DESIGN_DERIVED | Authenticated customers can save and remove product favorites. |
| FR-CUS-004 | PROPOSED | Store customer preferences only when the purpose, consent, retention, and deletion behavior are defined. |

## Organization

| ID | Class | Requirement |
| --- | --- | --- |
| FR-ORG-001 | APPROVED | Represent one business operating multiple branches; do not model each branch as an independent SaaS tenant. |
| FR-ORG-002 | PROPOSED | Maintain branch identity, address/contact data, operating hours, and configurable operational settings. |
| FR-ORG-003 | PROPOSED | Associate employees with permitted branch scopes and employment status. |
| FR-ORG-004 | TBD | Define branch discovery, customer selection, default branch, and behavior when a selected branch cannot fulfill a request. |

## Product Catalog

| ID | Class | Requirement |
| --- | --- | --- |
| FR-CAT-001 | DESIGN_DERIVED | Browse and search products; filter by category, availability, customizable status, and eggless availability; paginate and sort results. |
| FR-CAT-002 | DESIGN_DERIVED | Product cards expose images, names, descriptions, starting prices, ratings/review counts, badges, and availability indicators where supplied. |
| FR-CAT-003 | DESIGN_DERIVED | Product details expose multiple images, description, rating/review count, preparation time, and product characteristics. |
| FR-CAT-004 | DESIGN_DERIVED | Product customization supports dynamic size/serving choices, filling choices, optional paid add-ons, complimentary inscription, chef notes/dietary requests, and quantity selection. |
| FR-CAT-005 | DESIGN_DERIVED | Display a price that responds to the selected product options and quantity; the backend must be authoritative when implementing this behavior (see BR-PRC-001). |
| FR-CAT-006 | PROPOSED | Manage product/category media, collections, tags/badges, and publication state through an authorized administration workflow. |
| FR-CAT-007 | PROPOSED | Product definitions may be shared across branches while availability and, if approved, price can vary by branch. |
| FR-CAT-008 | TBD | Define option-group requiredness, min/max selection, compatibility, option pricing basis, availability and historical option snapshots. |
| FR-CAT-009 | DESIGN_DERIVED | The reference cake design shows a 32-character maximum inscription; confirm whether that is product-specific or global before generalizing. The example price/options are listed in the screen mapping and are not global rules. |

## Procurement

| ID | Class | Requirement |
| --- | --- | --- |
| FR-PROC-001 | PROPOSED | Maintain suppliers and supplier-specific item/pricing history. |
| FR-PROC-002 | PROPOSED | Create purchase orders with line items, expected quantities/costs, branch or receiving location, and an auditable lifecycle. |
| FR-PROC-003 | PROPOSED | Record goods receipts against purchase orders and pass accepted quantities to inventory through a controlled operation. |
| FR-PROC-004 | PROPOSED | Preserve purchasing history and distinguish ordered, received, rejected, and outstanding quantities without assuming final status enums. |

## Inventory

| ID | Class | Requirement |
| --- | --- | --- |
| FR-INV-001 | APPROVED | Inventory scope includes ingredients, raw materials, recipes, finished products, purchasing, and production. |
| FR-INV-002 | PROPOSED | Track quantities by branch and stock location, with compatible units of measure and explicit conversions. |
| FR-INV-003 | PROPOSED | Record immutable/auditable stock movements for receipts, consumption, transfers, waste, reservations, release, and adjustments. |
| FR-INV-004 | PROPOSED | Track batches and expiration dates for perishable goods and recommend FEFO consumption where valid. |
| FR-INV-005 | PROPOSED | Define reservation and release behavior for orders/custom production; prevent overselling under concurrent requests and prevent negative inventory unless explicitly authorized by policy. |
| FR-INV-006 | PROPOSED | Support branch-to-branch transfer with source/destination, quantities, custody/receipt confirmation, and reconciliation. |
| FR-INV-007 | PROPOSED | Surface low-stock alerts based on configurable thresholds and branch/location. |
| FR-INV-008 | TBD | Decide costing method, reservation timing/expiry, negative-stock exception authority, conversion rounding, and whether finished products are stocked or made to order per item. |

## Production

| ID | Class | Requirement |
| --- | --- | --- |
| FR-PROD-001 | PROPOSED | Define recipes with ingredient requirements, units, expected yield, and versions. |
| FR-PROD-002 | PROPOSED | Record planned and actual ingredient consumption, output, waste, and responsible production batch. |
| FR-PROD-003 | PROPOSED | Calculate estimated and actual ingredient/production costs from traceable source data. |
| FR-PROD-004 | PROPOSED | Distinguish ready-made finished stock from made-to-order production without hardcoding the distinction into screen names. |
| FR-PROD-005 | TBD | Decide when a recipe version becomes effective, whether open orders pin a version, and how rework/yield variance is recorded. |

## Sales and Orders

| ID | Class | Requirement |
| --- | --- | --- |
| FR-SALES-001 | APPROVED | Cart use, checkout, and order access require an authenticated customer. |
| FR-SALES-002 | DESIGN_DERIVED | A customer can add a configured product and its option selections to a basket/cart. |
| FR-SALES-003 | PROPOSED | Persist cart items with product/option references, quantity, branch context, and a price quote that is revalidated at checkout. |
| FR-SALES-004 | PROPOSED | Validate selected options, branch availability, lead time, and fulfillment choice before order confirmation. |
| FR-SALES-005 | PROPOSED | Preserve historical order line prices and selected product options even if the live catalog later changes. |
| FR-SALES-006 | PROPOSED | Keep order status and payment status as independent lifecycle concepts; do not define final enum values until policy is approved. |
| FR-SALES-007 | TBD | Define cart expiry, maximum quantity, order state transitions, cancellation windows, returns, stock release, and order edits. |

## Finance and Payments

| ID | Class | Requirement |
| --- | --- | --- |
| FR-FIN-001 | APPROVED | Support cash and online payment methods. |
| FR-FIN-002 | PROPOSED | Record payment attempts/transactions and state changes separately from the order lifecycle. |
| FR-FIN-003 | PROPOSED | Verify online provider confirmations server-to-server and make callbacks idempotent. |
| FR-FIN-004 | PROPOSED | Provide controlled refunds, cash reconciliation, and invoice/expense/reporting capabilities after applicable accounting requirements are defined. |
| FR-FIN-005 | PROPOSED | Never store raw payment card number, CVV, or equivalent card credentials. |
| FR-FIN-006 | TBD | Select provider, currency/accounting basis, tax/invoice regime, capture timing, refund rules, and cash handoff/reconciliation policy. |

## Fulfillment

| ID | Class | Requirement |
| --- | --- | --- |
| FR-FUL-001 | PROPOSED | Support delivery and branch pickup as fulfillment modes. |
| FR-FUL-002 | PROPOSED | Model delivery zones/fees, available time slots, tracking, and branch preparation capacity only after operating rules are approved. |
| FR-FUL-003 | TBD | Decide whether a customer can change branch or fulfillment after checkout and how this affects stock, price, delivery, and promise time. |

## Marketing and Loyalty

| ID | Class | Requirement |
| --- | --- | --- |
| FR-MKT-001 | DESIGN_DERIVED | Home/catalog may display promotions, coupon entry, and curated gift collections described in the supplied screens. |
| FR-MKT-002 | PROPOSED | Validate coupon dates, eligibility, applicable items/branches, usage limits, and customer constraints on the server. |
| FR-MKT-003 | APPROVED | Loyalty access is protected and requires authentication. |
| FR-MKT-004 | PROPOSED | Maintain loyalty earn/redeem activity as an auditable transaction ledger with controlled adjustments. |
| FR-MKT-005 | TBD | Decide coupon stacking, point earning/redemption, tiers, expiry, reversals, and offer funding/priority. |

## Custom Creations

| ID | Class | Requirement |
| --- | --- | --- |
| FR-CUSTOM-001 | DESIGN_DERIVED | The home experience can offer a custom-creation quotation request. |
| FR-CUSTOM-002 | PROPOSED | Capture a structured customer brief and optional reference attachments for a custom cake request. |
| FR-CUSTOM-003 | PROPOSED | Staff can prepare a quotation which the customer may accept; deposit and production steps are separate decisions. |
| FR-CUSTOM-004 | TBD | Define quote expiry, revisions, deposits, cancellation, attachment retention, and custom production scheduling. |

## Engagement, Content, Analytics, and Audit

| ID | Class | Requirement |
| --- | --- | --- |
| FR-ENG-001 | DESIGN_DERIVED | Product cards/details may show rating and review counts; review writing/eligibility is not defined by the screens. |
| FR-ENG-002 | DESIGN_DERIVED | The home screen may indicate notifications; channel, consent, delivery, and retention are unresolved. |
| FR-ENG-003 | PROPOSED | Provide customer support records and controlled communication history. |
| FR-CONT-001 | PROPOSED | Authorized staff can manage home sections, banners, product collections, brand configuration, and feature configuration for the one business. |
| FR-AN-001 | PROPOSED | Provide sales, inventory, production, cost, profit, and customer reports using permission-scoped data. |
| FR-AN-002 | PROPOSED | Maintain audit/activity history for sensitive business operations, financial actions, access changes, and inventory changes. |

## Classification rules

The detailed capabilities of inventory, procurement, production, order processing, RBAC, finance, fulfillment, and reporting are proposals unless a row says otherwise. An approved domain scope does not approve every design detail, policy, status, or value within that domain. For example, the reference cake prices are examples; only the screen's dynamic-option/pricing behavior is design-derived.
