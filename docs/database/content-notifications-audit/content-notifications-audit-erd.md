# Content, Engagement, and Infrastructure ERDs

These proposed diagrams show cardinality and optionality; cross-domain boxes are existing owner entities, not Phase 4.11 additions. All relationships are subject to pinned-version/schema review.

## Content pages, sections, banners, collections, and files

```mermaid
erDiagram
  ContentPage ||--o{ ContentPageVersion : versions
  ContentPage o|--o| ContentPageVersion : current_published_version
  ContentPage ||--o{ ContentPublication : publication_operations
  ContentPageVersion ||--o{ ContentSection : contains
  ContentPageVersion ||--o{ ContentPublication : publishes
  Banner ||--o{ BannerPlacement : placed_at
  Branch o|--o{ BannerPlacement : optional_branch_scope
  File ||--o{ Banner : image_file
  Collection ||--o{ CollectionProduct : curated_membership
  Product ||--o{ CollectionProduct : appears_in
  File o|--o{ Collection : optional_cover
  Banner o|--o{ ContentSection : optional_banner_target
  Collection o|--o{ ContentSection : optional_collection_target
  Category o|--o{ ContentSection : optional_category_target
  Promotion o|--o{ ContentSection : optional_promotion_target
```

A page owns zero or many versions and has zero or one current published version; every version belongs to exactly one page. A version contains zero or many ordered sections. Publication records point to one page and exact version. Banner placement has exactly one Banner and zero or one Branch (NULL is business-wide). A Collection has zero or many products through CollectionProduct; each join belongs to one Collection and one Catalog Product. Optional ContentSection targets have typed FKs and a type/reference check.

## Custom requests, quotations, and conversion

```mermaid
erDiagram
  CustomerProfile ||--o{ CustomRequest : owns
  Branch o|--o{ CustomRequest : preferred_branch
  EmployeeProfile o|--o{ CustomRequest : assigned_to
  CustomRequest ||--|{ CustomRequestVersion : revisions
  CustomRequest ||--o{ CustomRequestMessage : conversation
  CustomRequest ||--o{ CustomRequestStatusHistory : history
  CustomRequestVersion ||--o{ CustomRequestAttachment : brief_files
  CustomRequestMessage o|--o{ CustomRequestAttachment : message_files
  File ||--o{ CustomRequestAttachment : referenced_file
  CustomRequestVersion ||--o{ CustomRequestFeasibilityAssessment : assessed_as
  Branch ||--o{ CustomRequestFeasibilityAssessment : assessed_for
  CustomRequest ||--o{ Quotation : quoted_by
  Quotation ||--|{ QuotationVersion : versions
  Quotation ||--o{ QuotationStatusHistory : history
  QuotationVersion ||--o{ QuotationItem : draft_or_issued_lines
  QuotationVersion ||--o{ QuotationAcceptance : accepted_exact_version
  Quotation ||--o| QuotationAcceptance : accepted_once
  QuotationAcceptance o|--o| Order : converted_to_pending_order
  PaymentAllocation }o--|| Order : verified_deposit_source
  ProductionOrder }o--|| Order : production_after_release
  StockReservation }o--|| Order : stock_owner_contract
```

CustomRequestAttachment has a CHECK requiring exactly one of custom_request_version_id or custom_request_message_id. An assessment belongs to one exact brief version and Branch. A draft QuotationVersion may have zero items; an issued version must have one or more. It can have zero or one acceptance; acceptance points to exactly one version and may link to at most one Sales Order. The Order, PaymentAllocation, ProductionOrder, and StockReservation are external owner records. No relationship here grants approval or reserves resources automatically.

## Favorites, reviews, moderation, and ratings

```mermaid
erDiagram
  CustomerProfile ||--o{ CustomerFavorite : saves
  Product ||--o{ CustomerFavorite : favorited
  CustomerProfile ||--o{ ProductReview : authors
  Product ||--o{ ProductReview : receives
  OrderItem o|--o| ProductReview : optional_eligibility_evidence
  ProductReview ||--|{ ProductReviewVersion : revisions
  ProductReview ||--o{ ReviewModerationHistory : moderation
  ProductReviewVersion ||--o{ ReviewAttachment : has_files
  File ||--o{ ReviewAttachment : referenced_file
  ProductReview ||--o{ ReviewReply : receives_business_reply
  EmployeeProfile ||--o{ ReviewReply : authored
  ProductReview ||--o{ ReviewReport : reported
  CustomerProfile ||--o{ ReviewReport : reporter
```

One CustomerFavorite belongs to exactly one CustomerProfile and Product. ProductReview links one customer/product and optional qualifying OrderItem while OQ-ENG-001 is open; if verified purchase is approved, enforce one review per eligible item. A review has versions; the public pointer selects at most one approved version. RatingAggregate is a query/projection, not another authoritative entity.

## Notifications, templates, delivery, and devices

```mermaid
erDiagram
  NotificationTemplate ||--|{ NotificationTemplateVersion : versions
  NotificationTemplateVersion ||--o{ Notification : rendered_from
  Notification ||--o{ NotificationRecipient : addressed_to
  User ||--o{ NotificationRecipient : receives
  User ||--o{ NotificationPreference : chooses
  UserConsent o|--o{ NotificationPreference : consent_reference
  NotificationRecipient ||--o{ NotificationDelivery : channel_delivery
  NotificationDelivery ||--o{ NotificationDeliveryAttempt : attempted
  NotificationDelivery ||--o{ NotificationProviderEvent : provider_evidence
  User ||--o{ DeviceToken : owns
```

A logical Notification can have zero or many per-user recipient rows while recipient expansion is pending or when no direct recipient is required. A recipient can have zero or many channel deliveries; each delivery has zero or many attempt and normalized provider event rows. A preference may reference an exact consent record but never replaces it. A DeviceToken belongs to exactly one User at a time; revoked history is retained per policy.

## Support and centralized files

```mermaid
erDiagram
  CustomerProfile ||--o{ SupportTicket : opens
  SupportCategory o|--o{ SupportTicket : classifies
  Branch o|--o{ SupportTicket : branch_scope
  Order o|--o{ SupportTicket : optional_order_context
  CustomRequest o|--o{ SupportTicket : optional_request_context
  Payment o|--o{ SupportTicket : optional_payment_context
  SupportTicket ||--o{ SupportMessage : conversation
  SupportTicket ||--o{ SupportAssignment : assignment_history
  EmployeeProfile ||--o{ SupportAssignment : assigned_employee
  SupportTicket ||--o{ SupportStatusHistory : state_history
  SupportTicket ||--o{ SupportSatisfactionSurvey : optional_survey
  SupportMessage ||--o{ SupportAttachment : attachments
  File ||--o{ SupportAttachment : referenced_file
  File ||--|{ FileVersion : content_versions
  FileVersion ||--o{ FileVariant : derived
  FileVersion ||--o{ FileScanResult : scan_history
```

SupportTicket may have zero or one typed related Order, CustomRequest, or Payment according to a CHECK; Support never owns those records. Each SupportAttachment belongs to one message and one File. A File has versions, and a version may have multiple variants/scan results. Custom request/review/banner/collection attachments use their specific typed joins.

## Audit, outbox, jobs, settings, retention, and privacy

```mermaid
erDiagram
  User o|--o{ AuditEvent : actor
  Branch o|--o{ AuditEvent : optional_scope
  AuditEvent ||--o{ AuditAlert : triggers
  User ||--o{ AuditReview : reviewer
  DomainEventOutbox ||--o{ OutboxDeliveryAttempt : dispatched
  ProcessedEvent }o--|| DomainEventOutbox : deduplicates
  SystemSetting ||--|{ SystemSettingVersion : versions
  User ||--o{ SystemSettingVersion : changed_by
  RetentionPolicy ||--o{ DataPrivacyRequest : governs_review
  CustomerProfile ||--o{ DataPrivacyRequest : requests
  User ||--o{ DataPrivacyRequest : authenticated_subject
  File o|--o{ DataPrivacyRequest : restricted_export
```

AuditEvent's resource kind/ID is intentionally a typed code plus UUID without arbitrary FK; the source owner remains authoritative. DomainEventOutbox is the existing Phase 4.8 proposed pattern. One event may have multiple delivery attempts/consumers; ProcessedEvent is unique by consumer/event. A SystemSetting has immutable versions. RetentionPolicy and DataPrivacyRequest references are governed metadata, not automatic deletion commands.
