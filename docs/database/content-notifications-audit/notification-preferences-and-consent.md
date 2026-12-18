# Notification preferences and consent

Phase 4.3 intentionally omitted generic CustomerPreference, and Phase 4.2 owns UserConsent. NotificationPreference is a narrowly justified candidate for current recipient/category/channel delivery choice, not a consent record. Fields: UUID; user_id; purpose/category code; channel; enabled; effective_at; changed_by/source; optional consent_id to exact UserConsent; created_at; supersedes_id. Unique one effective preference per user/purpose/channel; append history rather than lose prior choice.

Essential security/transactional notices and optional marketing are distinct purpose classes. The exact mandatory-channel and opt-out behavior is unresolved. Registration, loyalty enrollment, a segment, a purchased order, or a preference row cannot create marketing consent. For a message requiring consent, re-check the latest authoritative UserConsent and any withdrawal at actual dispatch, not only when the audience was built. A cached permission is not authoritative.

Unsubscribe must be captured as a new consent decision through Identity's consent pathway and propagated idempotently to any channel suppression projection. Do not duplicate legal text/version/evidence. Distinguish technical delivery preferences from legal permission; absent permission means suppress, not infer.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-CUS-004 PROPOSED, FR-MKT-003 APPROVED only for authenticated loyalty access; OQ-ENG-002, OQ-ID-005, OQ-DATA-001 OPEN.
