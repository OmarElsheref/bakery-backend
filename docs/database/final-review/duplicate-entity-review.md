# Duplicate entity and field review

The model names across the 327 retained dictionary rows are unique. Duplicate concepts and repeated fields can still arise across domains, so this review compares ownership and semantics rather than relying on name equality alone.

| Comparison | Consolidated resolution | Why / history |
|---|---|---|
| User vs CustomerProfile vs EmployeeProfile | Keep Identity User as principal; Customer and Employee are one-to-one domain profiles | Profiles add business facts without duplicating credentials or identity lifecycle. Phase 4.3 already links both profiles to User. |
| EmployeeBranchAssignment vs UserRoleAssignment | Keep both | Employment/location eligibility and permission grants answer different questions. Neither implies the other. |
| CustomerPreference vs NotificationPreference | Do not restore generic CustomerPreference; retain only bounded profile preference already modeled and channel/category NotificationPreference | Phase 4.3 intentionally omitted generic CustomerPreference. Notification choices are not legal consent. |
| UserConsent vs MarketingConsent | UserConsent remains legal evidence; Marketing calls Identity consent contract | Marketing purpose and campaign membership do not create consent evidence. No duplicate consent entity is added. |
| ProductMedia vs File | Keep ProductMedia as Catalog association/presentation; File/FileVersion own binary metadata/version/scan facts | Phase 4.12 reconciles duplicated storage key/MIME/size/checksum fields into FileVersion; association retains role, alt text, order and product ownership. |
| SupplierDocument / PO / Order / delivery evidence vs File | Keep typed business associations; FileVersion owns storage metadata | Supplier verification, purchasing context, order visibility and delivery proof remain their domain facts. No MediaAsset table is retained. |
| Product price vs order/quote price | Catalog owns current inputs; Sales snapshots accepted quote/order components; custom quotation snapshots its own accepted terms | A new catalog price cannot rewrite accepted commercial history. |
| Order payment vs custom deposit | Finance Payment/Transaction/Allocation is the only collected-money source | Quotation may state a proposed deposit amount, not a paid balance. Support and custom request cannot create a parallel deposit ledger. |
| Inventory reservations vs stock movements/balances | Keep distinct | Reservations affect availability; only posted movement facts change physical quantity. Balance rows are reconciled projections. |
| Loyalty balance vs ledger/lots | Keep transactions/lots/allocations authoritative; balance is derived | Avoid a second mutable points source. Conditional gift card uses a separate future stored-value ledger. |
| Domain settings vs SystemSetting | Domain-owned models keep pricing/tax/stock/production/loyalty rules; SystemSetting only holds registered cross-cutting keys | Phase 4.3 omitted generic BranchSetting. No credentials or arbitrary executable rules in generic settings. |
| SecurityEvent vs AuditEvent | Retain as separate purposes, with a no-duplicate rule for one occurrence | SecurityEvent records identity/security detection/decision evidence; AuditEvent records business actions and restricted access review. Administrative security-sensitive actions may link/correlate, not copy full payloads. |
| Status history vs AuditEvent | Retain both when both invariants are required | Domain history proves state transition and supports owner lifecycle; AuditEvent proves sensitive actor/reason/access. One may reference the other via correlation. |
| DomainEventOutbox vs OutboxEvent vs BackgroundJobRun | Reuse Phase 4.8 DomainEventOutbox; do not add OutboxEvent. Keep BackgroundJobRun operational tracking | Outbox is committed domain intent; job run is execution metadata. They are not interchangeable. |
| Generic approval vs typed approval records | Keep domain-specific PurchaseApproval and other typed decisions; no universal Approval entity | Authority, thresholds and state transitions differ by domain and remain subject to owner decisions. |
| RatingAggregate and financial summaries | Keep as rebuildable projection/view, not a second source entity | Source domains retain facts; projections require rebuild and reconciliation. |

## Consolidation history preserved

- Phase 4.8: OrderItemSnapshot folded into OrderItem; OrderFinancialSummary represented as a view; OrderRevisionItem and DomainEventOutbox added with justification.
- Phase 4.9: DeliveryAssignmentHistory consolidated into append-only DeliveryAssignment; shared IdempotencyKey/DomainEventOutbox reused.
- Phase 4.10: coupon use consolidated into PromotionRedemption; gift-card entities remain conditional.
- Phase 4.11: BannerBranch folded into BannerPlacement; NotificationType fixed registry; FileAccessEvent folded into AuditEvent; OutboxEvent reuses DomainEventOutbox; CustomRequestFeasibilityAssessment added.
- Phase 4.12: undefined MediaAsset references reconciled to File/FileVersion. No new retained business entity was added in this review.
