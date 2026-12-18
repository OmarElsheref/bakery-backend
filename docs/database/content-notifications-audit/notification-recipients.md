# Notifications and recipients

Notification (notifications) records one source event/use case: UUID PK; notification_type_code; purpose/channel policy reference; source_event_id UUID; source_owner_code; safe related resource kind/id; template_version_id nullable; correlation_id; created_at; optional expiry_at. Unique source-event/type combination prevents creating duplicate logical notifications on replay. Avoid copying raw addresses, payment data, full order contents, or sensitive notes into payload.

NotificationRecipient (notification_recipients) represents one recipient-specific delivery/read state: UUID PK; notification_id uuid; recipient_user_id uuid; optional customer_profile_id/employee identity scope; localized rendered snapshot or safe rendering inputs; read_at/dismissed_at/expires_at; created_at. Unique notification/user. Create one recipient row per in-app recipient. A bulk campaign is processed in bounded idempotent batches rather than a single unbounded transaction; audience membership is not copied as PII into Notification.

Customers see only their own rows. Staff-only operational notices have explicit internal purpose and cannot enter customer serializers. Resource links are typed allow-listed owner references; a guessed related-resource ID does not grant access. Unread index is by recipient, read_at, and created_at descending; expired notices hide by query and follow retention.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-ENG-003 PROPOSED, FR-ID-004 APPROVED; OQ-ENG-002 and OQ-DATA-001 OPEN.
