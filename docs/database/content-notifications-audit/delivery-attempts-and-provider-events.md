# Delivery attempts and provider events

NotificationDeliveryAttempt is append-only evidence per send attempt: UUID, delivery_id, positive attempt_number, operation/idempotency key reference, provider/account ref, start/finish timestamps, result state, safe error code, provider message ID, correlation ID. Unique delivery/attempt_number and unique operation key. Do not store rendered body, secret token, or credentials in attempt/error fields.

NotificationProviderEvent stores normalized inbound callback facts: UUID, provider key, provider_event_id, delivery/provider message reference, event type, occurred/received timestamps, signature_verification result, payload digest, allow-listed fields. Unique provider_key/provider_event_id. Raw callback body is not retained by default; if a provider/legal requirement forces retention, it requires a separate encrypted, access-controlled, short-lived evidence policy.

Verify callback authenticity before state transition. Map provider event to a delivery only through a known provider message/attempt reference. A duplicate callback returns the previous handling result. An older event cannot regress a terminal state; use monotonic transition rules and preserve each event. Provider event receipt and outbox/processing key commit atomically. Never trust client-provided provider state.

**Trace:** FR-ENG-002 DESIGN_DERIVED, NFR-IDEMP-001, NFR-LOG-002 PROPOSED; OQ-ENG-002, OQ-OPS-002, OQ-DATA-001 OPEN.
