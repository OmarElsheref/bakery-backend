# Transactional outbox

Reuse the Phase 4.8 DomainEventOutbox and Phase 4.9 conventions. Candidate OutboxEvent is consolidated into this existing shared contract; do not create a parallel table. Its logical fields include UUID event ID; owner/aggregate kind and ID; event type/schema version; aggregate sequence; occurred_at/created_at; correlation/causation IDs; bounded safe payload JSON; state; attempt/lease/next-attempt/published timestamps; safe error code. The source owner inserts event intent in the same local DB transaction as its state change.

Payload contains stable typed references and minimal facts needed by a subscriber, not credentials, raw files, full customer messages, addresses, payment secrets, or unfiltered before/after state. Schema version and allow-list permit safe evolution. An event is not proof of a committed remote/provider effect; it is committed local intent.

Content publication, quotation acceptance/order-conversion request, review moderation, consent withdrawal propagation, support workflow requests, setting changes, audit alerts, and privacy processing may emit owner events when the owner determines a cross-domain action is required. For pure local state changes, no event is necessary. No broker or microservice boundary is introduced.

**Trace:** NFR-TX-001, NFR-IDEMP-001, BR-AUD-001; OQ-OPS-001/002, OQ-AUD-001 OPEN.
