# Open decisions, blockers, and extensions

All source questions remain open in docs/business/open-questions.md. Proposals below do not resolve them.

## Custom Creations

| ID | Decision needed | Data/design affected |
|---|---|---|
| OQ-CUSTOM-001 | Quote validity and expiry (72 hours is only illustrative) | QuotationVersion.valid_until, expiry worker, acceptance race |
| OQ-CUSTOM-002 | Deposit required, calculation, collection timing, refundability (50% is not approved) | quote snapshots, Finance obligation/allocation, Sales order state |
| OQ-CUSTOM-003 | Post-acceptance revision/cancellation and non-refundable work | quote versioning, OrderRevision, Finance refund, Production |
| OQ-CUSTOM-004 | Allowed attachment types/sizes and retention (90 days is unapproved) | File quarantine/scan, attachment access, retention/holds |

## Engagement, privacy, audit, and administration

| ID | Decision needed | Data/design affected |
|---|---|---|
| OQ-ENG-001 | Review eligibility, purchase state, review/edit rules, moderation/appeals | qualifying OrderItem FK, uniqueness, moderation, rating projection |
| OQ-ENG-002 | Notification channels, transactional/marketing purpose, consent and unsubscribe | NotificationPreference, dispatch suppression, delivery evidence |
| OQ-DATA-001 | Retention, erasure/anonymization, legal holds | every personal/file/event record; owner-by-owner request outcome |
| OQ-AUD-001 | Audit actions, immutability, access, retention | AuditEvent fields, append-only enforcement, export |
| OQ-AUD-002 | Who reviews sensitive actions, approval separation/cadence | AuditReview/Alert, quotation/settings/refund permissions |
| OQ-ADM-001 | Admin workflows, roles, content/quote approvals | authorization scopes, optional approval extension |
| OQ-ID-005 | Legal terms/privacy document version and consent lifecycle | reuse Identity LegalDocument/Version/UserConsent only |

## Cross-domain blockers

- **Sales:** OQ-SALES-002/003: exact Order pending/confirmation lifecycle, custom conversion idempotency, amendments and cancellation.
- **Finance:** OQ-FIN-001/002/003/004/006/007: currency/scale/tax, provider, verified collection, deposits, cancellation and refund rules.
- **Production/Inventory:** OQ-PROD-001..004 and OQ-INV-001..006: made-to-order policy, capacity, recipe/stock feasibility, reservation timing/expiry.
- **Fulfillment/Organization:** OQ-FUL-001..004 and OQ-ORG-002..004: branch selection, local calendars, delivery/pickup and assignment scope.
- **Marketing:** OQ-MKT-001..005: promotion/loyalty terms affecting quote and notification.
- **Operations:** OQ-OPS-001/002: load, availability, retry/replay retention, backup/recovery targets.

## Proposed extensions, not approved scope

Advanced content approval/reviewer workflow, advanced support SLA calendars/escalation, privacy export/deletion automation, external storage/scanning, notification provider delivery, background job execution, audit hash chaining/immutable archive, dynamic segment expansion for notifications, and high-volume campaign fan-out need owner/legal/operations approval. This design describes persistence boundaries only. No provider, bucket, broker, queue, or legal compliance regime is selected.

## Implementation gates

Resolve applicable OQs; accept cross-domain ownership; choose Postgres and Prisma versions; validate partial/composite/check constraints; define currency/timezone/rounding and retention; approve RBAC and separation of duties; document provider/storage integration contracts; then review the complete database in Phase 4.12. Do not turn this proposal into migrations or runtime behavior as part of Phase 4.11.
