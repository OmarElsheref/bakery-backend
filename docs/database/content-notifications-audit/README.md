# Content, Custom Creations, Engagement, Notifications, Support, Files, Audit, and System Infrastructure — Phase 4.11

> **Status: proposed database design for owner review.** This phase documents conceptual/logical architecture and illustrative PostgreSQL/Prisma shapes only. It adds no executable schema, migration, table, seed, application feature, provider, storage service, or job runner.

## Scope and decisions

This design covers public content and publication, custom-creation briefs and quotations, customer favorites/reviews, notifications and support, centralized file metadata, business audit, transactional event delivery, operational job tracking, settings, retention, and privacy requests. It preserves the single-business/multiple-branch modular monolith and the existing Identity, Organization, Catalog, Inventory, Production, Sales, Finance, Fulfillment, and Marketing/Loyalty owners.

The prompt lists 60 candidates. The review recommends **57 Phase 4.11 entities**: 56 retained candidate concepts plus one addition, `CustomRequestFeasibilityAssessment`, to preserve versioned branch/production feasibility decisions without copying stock or capacity. `BannerBranch` is consolidated into branch-scoped `BannerPlacement`; `NotificationType` is a fixed backend registry; `FileAccessEvent` is represented by restricted `AuditEvent`; `OutboxEvent` reuses the Phase 4.8 `DomainEventOutbox` convention. Existing external entities are typed references and are not included in the 57 count. See the [entity dictionary](entity-dictionary.md).

Important existing decisions are carried forward: Phase 4.3 deliberately omitted a generic `CustomerPreference`; Phase 4.2 owns versioned `UserConsent`; Phase 4.8 owns `PriceQuote`, `Order`, `OrderItem`, shared `IdempotencyKey`, and proposed `DomainEventOutbox`; Phase 4.9 owns verified payments, allocations, and refunds. ProductMedia, SupplierDocument, PurchaseOrderAttachment, OrderDocument, and fulfillment proof retain their domain-specific meaning, while the Phase 4.12 consolidated proposal assigns common binary metadata to File/FileVersion and typed FKs. No runtime File service or migration exists.

FR-CUS-003 and FR-CUSTOM-001 are DESIGN_DERIVED. FR-ID-004, FR-ID-005, FR-ORG-001, FR-INV-001, FR-FIN-001, FR-SALES-001, and FR-MKT-003 remain APPROVED only at their stated scope. FR-CUSTOM-002/003, FR-ENG-003, FR-CONT-001, FR-AN-002 and BR-CUSTOM-001/BR-AUD-001 are PROPOSED; FR-CUSTOM-004, FR-CUS-004, OQ-CUSTOM-001..004, OQ-ENG-001/002, OQ-DATA-001, OQ-AUD-001/002 and OQ-ADM-001 remain TBD/OPEN as their source registers state. Design recommendations do not change those classifications.

## Reading order

1. [Domain overview](domain-overview.md), [content pages](content-pages-schema.md), [versioning](content-versioning.md), [sections](dynamic-content-sections.md), [banners](banners-and-placements.md), [collections](product-collections.md), [publication](content-publication.md).
2. [Custom requests](custom-requests-schema.md), [brief versions](custom-request-versions.md), [attachments](custom-request-attachments.md), [messages](custom-request-messages.md), [lifecycle](custom-request-lifecycle.md), [production feasibility](production-feasibility-integration.md).
3. [Quotations](quotations-schema.md), [versions](quotation-versioning.md), [items](quotation-items.md), [acceptance](quotation-acceptance.md), [lifecycle](quotation-lifecycle.md), [deposit/order integration](deposit-and-order-integration.md).
4. [Favorites](customer-favorites.md), [reviews](product-reviews-schema.md), [review versions](review-versioning.md), [moderation](review-moderation.md), [replies/reports](review-replies-and-reports.md), [rating aggregation](rating-aggregation.md).
5. [Notification types](notification-types.md), [templates](notification-templates.md), [recipients](notification-recipients.md), [preferences/consent](notification-preferences-and-consent.md), [delivery](notification-delivery.md), [attempts/provider events](delivery-attempts-and-provider-events.md), [retry policy](notification-retry-policy.md), [device tokens](device-tokens.md).
6. [Support tickets](support-tickets-schema.md), [messages/attachments](support-messages-and-attachments.md), [assignments](support-assignments.md), [lifecycle](support-lifecycle.md), [SLA/satisfaction](support-sla-and-satisfaction.md), [domain integration](support-domain-integration.md).
7. [Files](file-management-schema.md), [versions/variants](file-versions-and-variants.md), [security/lifecycle](file-security-and-lifecycle.md), [access/retention](file-access-and-retention.md).
8. [Business audit](business-audit-events.md), [immutability/security](audit-immutability-and-security.md), [reviews/alerts](audit-reviews-and-alerts.md), [logging boundaries](logging-boundaries.md), [outbox](transactional-outbox.md), [recovery](outbox-processing-and-recovery.md), [consumer idempotency](consumer-idempotency.md), [background jobs](background-job-tracking.md).
9. [System settings](system-settings.md), [versioning](settings-versioning.md), [retention](data-retention-policies.md), [privacy requests](data-privacy-requests.md), [authorization](authorization-and-security.md).
10. Reference/review: [worked examples](business-examples.md), [entity dictionary](entity-dictionary.md), [ERDs](content-notifications-audit-erd.md), [constraints/indexes](constraints-and-indexes.md), [transactions](transaction-boundaries.md), [illustrative Prisma](proposed-prisma-models.md), [traceability](requirements-traceability.md), [open decisions](open-decisions.md).

Related proposed ADRs: [018 versioned content publication](../../decisions/018-versioned-content-publication.md), [019 immutable quotations](../../decisions/019-immutable-quotation-versions-and-acceptance.md), [020 centralized file metadata](../../decisions/020-centralized-file-metadata.md), [021 notification and consent boundaries](../../decisions/021-notification-delivery-and-consent-boundaries.md), [022 append-only audit](../../decisions/022-append-only-business-audit-architecture.md), [023 outbox and idempotency](../../decisions/023-transactional-outbox-and-idempotent-consumers.md), and [024 settings and retention](../../decisions/024-versioned-settings-and-retention-boundaries.md).

## Boundaries and gates

Content references Catalog and Marketing records but does not copy products, prices, promotions, or availability. Custom Creations owns a request brief and quotation versions; Sales owns the resulting commercial order, Finance owns collected deposits/refunds, and Production/Inventory own feasibility and physical commitments. Support may request an authorized workflow and observe its result; it cannot mutate another domain's ledger.

All review eligibility, quote expiry/deposits/cancellation, channels/consent, retention periods, file limits, approval flows, SLA targets, publication overlap rules, and recovery objectives remain owner decisions. The final cross-domain review is recorded in the [Phase 4.12 review](../final-review/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.