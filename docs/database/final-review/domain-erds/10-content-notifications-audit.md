# Content, Engagement and Infrastructure ? final review ERD partition

This partition consolidates the Mermaid diagrams from the existing Phase 4.11 source document. The phase source remains the detailed domain reference. The final review's canonical entity and relationship registries index the whole design. Cross-domain edges are owner references and coordination contracts; they do not grant shared write access.

Source: [phase README](../../content-notifications-audit/README.md) and [phase ERD](../../content-notifications-audit/content-notifications-audit-erd.md). Update the source and this review partition together after an accepted change.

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
