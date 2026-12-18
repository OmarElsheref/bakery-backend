# Notification delivery

NotificationDelivery (notification_deliveries) records one recipient-channel delivery intent: UUID PK; notification_recipient_id; channel; provider_account_id/reference nullable; safe destination hash/masked suffix (not a raw email/phone/token); state; scheduled_at/created_at/updated_at/sent_at/delivered_at/failed_at; next_attempt_at; provider_message_id nullable; safe last_error_code; row_version. Unique recipient/channel per logical send unless explicit resend operation is approved.

States are candidates: QUEUED, PROCESSING, PROVIDER_ACCEPTED, DELIVERED, FAILED, SUPPRESSED, CANCELLED, UNKNOWN. Provider accepted is not delivered; provider callbacks are external evidence and may be delayed, duplicated, or absent. Unknown status remains reconcilable, not converted to success by timeout. In-app read state is on NotificationRecipient; transport delivery is not required for the in-app record to exist.

Before each attempt, verify recipient status, channel setting, current consent when applicable, template version, destination availability, and suppression policy. Provider calls occur outside database transactions. Persist attempt intent before call and result after; recover ambiguity by provider query or bounded retry only when idempotency contract permits. No exact-once guarantee.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-ENG-003 PROPOSED, FR-FIN-003 PROPOSED for callback-handling analogy only; OQ-ENG-002, OQ-OPS-001/002 OPEN.
