# Notification retry and reconciliation policy

No provider, queue, or retry duration is selected. Proposed bounded policy: classify errors into transient, permanent, consent-suppressed, invalid destination, and unknown outcome; persist next_attempt_at, attempt count, and safe error code; use a bounded exponential schedule with jitter only after the owner chooses maximum attempts and retry horizon. Permanent/suppressed outcomes stop immediately. Dead-letter means an inspectable terminal operational state, not message loss or customer success.

Do not retry an unknown send blindly if it could duplicate a sensitive transactional message. Query provider status or reconcile by stable provider idempotency reference first. Notifications must remain idempotent at logical recipient/type/source key; each physical attempt has a distinct numbered record. Duplicate callback processing is deduplicated by provider event ID. Consent is revalidated before every marketing attempt.

Reconcile queued items whose lease expired, provider-accepted items with no callback after chosen timeout, and failed items awaiting review. Alerting/ownership and service-level objectives depend on OQ-OPS-001/002 and OQ-ENG-002. This document defines data needed for recovery; it does not implement a worker.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-FIN-003 PROPOSED for reliability pattern only, NFR-IDEMP-001; OQ-OPS-001/002, OQ-ENG-002 OPEN.
