# ADR 021: Notification delivery and consent boundaries

- **Status:** Proposed for owner review
- **Date:** 2026-12-18
- **Scope:** Notification types/templates/preferences, recipients, delivery attempts, callbacks, and device tokens
- **Supersedes:** None

## Context

The existing screen only indicates notifications; channels, consent, delivery history, providers, unsubscribe, and retention are unresolved. Phase 4.2 owns UserConsent; Phase 4.3 deliberately omitted a generic CustomerPreference. A delivery provider may accept a message without confirming device/mailbox delivery.

## Proposed decision

1. Use reviewed backend event/purpose code registry; do not persist administrator-created executable NotificationType handlers.
2. Version templates by purpose/channel/language; snapshot exact version and safe rendered content per recipient where required.
3. Keep NotificationPreference as channel/category delivery choice, separate from Identity-owned UserConsent and legal text/version.
4. Separate SECURITY/TRANSACTIONAL/MARKETING/INTERNAL_OPERATIONAL purpose. Revalidate marketing consent and suppression immediately before every send.
5. Record each recipient delivery, attempt, and normalized provider event separately. Distinguish provider accepted from delivered and unknown.
6. Use stable operation IDs, provider event deduplication, bounded retry/reconciliation, and revoked token history. Promise at-least-once processing, not exactly-once delivery.
7. Do not select providers, send messages, or infer channel consent from account creation, loyalty enrollment, a segment, or order.

## Alternatives

| Alternative | Reason not selected |
|---|---|
| One mutable “sent” flag | Cannot represent attempts, callbacks, suppression, or uncertain outcomes. |
| Preference equals consent | Conflates convenience setting with legal evidence and withdrawal. |
| Retry every timeout | Can duplicate sensitive messages after an accepted send. |

## Consequences and gates

Channel/purpose matrix, transactional exceptions, retention, unsubscribe timing, provider callback security, token encryption, retry caps, and customer language fallback need OQ-ENG-002/OQ-ID-005/OQ-DATA-001 and operations review. No provider or notification behavior is implemented.

## Related

- [Notification preferences/consent](../database/content-notifications-audit/notification-preferences-and-consent.md)
- [Delivery attempts/provider events](../database/content-notifications-audit/delivery-attempts-and-provider-events.md)
- [Retry policy](../database/content-notifications-audit/notification-retry-policy.md)
