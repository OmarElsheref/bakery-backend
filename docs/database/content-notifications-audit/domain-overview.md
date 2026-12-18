# Domain overview and ownership

## Purpose

Phase 4.11 describes persistent facts needed by public content, custom creation, customer engagement, communications, support, file metadata, audit, and system operations. It follows [Phase 4.1 standards](../README.md) and the existing [modular-monolith boundaries](../../architecture/domain-boundaries.md). PostgreSQL/Prisma are documentation targets, not configured infrastructure.

## Owners

| Area | Owns | Does not own |
|---|---|---|
| Content Management | Page and section versions, banner placement, collection curation, publication history | Product/catalog truth, price, promotion eligibility, branch inventory |
| Custom Creations | Customer brief versions, clarification conversation, feasibility snapshots, quotation terms/acceptance | Commercial order/payment/stock/production ledgers |
| Customer Engagement | Favorites, review text/version/moderation, reply/report, rating read projection | Catalog products or order ownership |
| Notifications | Template versions, recipient records, channel preference, delivery attempts/events, device-token association | Identity consent source, arbitrary event execution, actual provider integrations |
| Support | Ticket, messages, assignments, status/SLA/satisfaction evidence | Direct refund, order, inventory, access-grant or payment mutation |
| Files | Opaque object metadata, immutable content versions, derived variants, scan facts | File bytes, public exposure without authorization, domain semantics |
| Audit/Operations | Restricted business audit, review/alert, shared outbox contract use, consumer processing, job-run evidence, settings and retention requests | Replacing domain owner records or writing business effects |

## Cross-domain rules

- Identity owns User, scoped RBAC, user language and UserConsent. Phase 4.3 omitted a generic CustomerPreference; this phase does not reintroduce one. A dedicated NotificationPreference is proposed only for recipient/category/channel delivery choices and references consent where required.
- Organization owns Branch, EmployeeProfile, and EmployeeBranchAssignment; job title or branch membership alone is not permission.
- Catalog owns Product, ProductVariant, Category, price inputs, configuration, BranchProduct and ProductMedia semantics. Marketing owns Promotion; Sales owns PriceQuote and accepted Order/OrderItem price snapshots.
- Custom quotations are not ordinary Sales PriceQuotes. On acceptance, use a typed Sales command to create one pending/unconfirmed Order linked to the accepted quotation version. Finance Payment, PaymentTransaction, PaymentAllocation, and Refund remain the sole payment/deposit authority; no deposit balance is duplicated.
- Inventory and Production validate custom feasibility through owner contracts and save assessment snapshots. No indefinite StockReservation or ProductionResourceAllocation exists for an unaccepted quote. Required acceptance/payment conditions and production eligibility remain separate.
- Notifications use authorized owner events and revalidate optional marketing consent at delivery. In-app recipient ownership is enforced by authenticated User/Customer boundary.
- Domain modules emit business audit facts with minimized data; request logs remain operational diagnostics. The Phase 4.8 DomainEventOutbox pattern and shared IdempotencyKey are reused; no second generic OutboxEvent table or broker is introduced.
- Files store opaque storage references only. Specific attachment join records provide real FKs; avoid generic polymorphic owner IDs. File access is represented by restricted AuditEvent, not a duplicate FileAccessEvent table.

## Classification and review

Source requirements retain their existing classifications. The proposal recommends, but does not approve, verified-purchase review eligibility; dual approval; content approval; required deposits; 72-hour quote validity; 90-day attachment retention; notification channels; support SLAs; privacy automation; or any legal compliance claim. See [traceability](requirements-traceability.md) and [open decisions](open-decisions.md).
