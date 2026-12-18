# Domain ownership matrix

| Domain | Authoritative writes and entities | Reads/contracts it may consume | Must not own |
|---|---|---|---|
| Identity and Access | User, identifiers, credentials, sessions, recovery, roles, permissions, assignments, consent, security events | Organization employee eligibility and domain resource scope | Customer commercial profile, stock, payment or order facts |
| Customer Management | CustomerProfile and saved CustomerAddress | Identity principal; Catalog public data | Credentials, consent proof, order address snapshots |
| Organization | Branch, EmployeeProfile, employment/branch history, department/position and operating hours | Identity principal/permissions | Permission grants, tenant lifecycle, order branch snapshots |
| Catalog | Product, variants, category, options, ProductMedia association, price inputs/history | Organization branch; File/FileVersion; inventory/production read contracts | Stock quantity, accepted order price, review/rating facts |
| Procurement | Supplier, supplier item/price/document context, PO revisions, approvals, receipts, inspections, returns | Organization; Inventory receipt command; Finance references; File metadata | Stock balances, supplier payable settlement |
| Inventory | Ingredient/UOM, warehouses/locations/lots, balances, movements, reservations, counts, transfers, waste and cost history | Procurement receipts; Production/Sales/Fulfillment commands | Product definition, customer payment, recipe authoring |
| Production | Recipe versions/BOM, batches, schedules/resources, execution/quality/rework/cost evidence | Catalog configuration; Inventory commands; Organization/Identity scope | Stock movement/balance, order pricing, payment |
| Sales | Cart, PriceQuote, Checkout, Order, commercial snapshots/revisions and returns | Catalog, Inventory, Production, Marketing, Finance, Fulfillment | Payment/refund ledger, stock ledger, provider credentials |
| Finance | Payment obligations/attempts/transactions/allocations/refunds/disputes/settlements and cash | Sales obligation; Identity/Organization scope; provider adapter | Order commercial status, fulfillment, raw provider secret/card data |
| Fulfillment | Zones/fees/slots/capacity/reservations/assignments/attempts/proof | Sales order, Organization hours, Inventory/Production owner commands, File | Order price, stock movements, Production capacity tables |
| Marketing and Loyalty | Campaign/promotion versions, coupon reservations/redemptions, points ledger, conditional rewards/referrals/gift cards | Identity consent, Catalog, Sales, Finance | Accepted order price, consent evidence, payment or stock ledger |
| Custom Creations | Brief versions, feasibility decisions, quotation versions/items and acceptance | Sales conversion; Finance allocation; Production/Inventory feasibility | Sales Order, payment/deposit balances, inventory/capacity reservations |
| Content | Page versions/publication, sections, banner/placement, collections | Catalog, Marketing, Organization, File | Product/promotion/stock truth, legal consent |
| Customer Engagement and Support | Favorites, review versions/moderation/replies/reports, support tickets/messages/assignments | Customer, Sales/Finance context, Identity permissions, File | Order/payment source state or consent |
| Notifications | Templates/recipient choice/delivery attempts/callback evidence/device tokens | Identity UserConsent; source-domain events | Business event source state, legal consent, provider secrets |
| File Metadata | File identity/version/variant/scan state | Identity access and typed domain associations | Attachment purpose/visibility, binary-provider decisions |
| Business Audit | AuditEvent, AuditReview, AuditAlert | Safe action-owner facts | Source-domain write or operational request logging |
| Reliability | Shared DomainEventOutbox convention, delivery attempt, ProcessedEvent, job-run evidence | Owner events and operation commands | Business policy, broker/queue behavior not approved |
| Configuration/Governance | Registered SystemSetting/version, RetentionPolicy, DataPrivacyRequest | Identity/branch scope and owner review results | Domain-owned rules, infrastructure secrets, legal erasure decision |

## Shared ownership guard

Each persistent fact has one write owner. Other modules use narrow contracts, explicit read models, or immutable references. A module boundary does not necessarily prohibit a same-database FK, but no module may bypass the owner by directly changing the other domain's repository.
