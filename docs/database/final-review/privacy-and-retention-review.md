# Privacy and retention review

## Data minimization

Collect only the identity/contact facts required for the operation. Customer dietary/allergen notes are customer-provided information, not a safety certification. Support messages, internal notes, addresses, notification destinations, device tokens, supplier records, audit facts and private files have restricted purpose and access. Do not copy full objects into audit/outbox/provider payloads.

## Retention classes

| Class | Example owner data | Candidate trigger | Status |
|---|---|---|---|
| Identity/security | identifiers, sessions, recovery, consent and security events | revocation, expiry, account closure, legal hold | Durations unresolved: OQ-ID-001..009, OQ-DATA-001. |
| Commercial/customer | address snapshots, order and quote history, support records | closure, statutory/business need, legal hold | OQ-SALES-003, OQ-CUSTOM-003, OQ-DATA-001. |
| Finance | transactions, allocations, refunds, cash and reconciliation | accounting/legal schedule | OQ-FIN-007 and external accounting review. |
| Inventory/production | posted movements, lots, batches, quality evidence and costs | owner lifecycle/statutory traceability | OQ-INV-004/005, OQ-PROD-002, OQ-DATA-001. |
| Files | FileVersion and typed associations | each domain purpose, references, hold and scan requirement | No universal period; OQ-CUSTOM-004/OQ-DATA-001. |
| Audit/events/jobs | AuditEvent, outbox, consumer receipts, job attempts | review/replay/recovery horizon | OQ-AUD-001/002, OQ-OPS-001/002. |
| Marketing/engagement | consent decisions, coupons/points, reviews, segments | purpose and legal rules | OQ-MKT-001..005, OQ-ENG-001/002, OQ-DATA-001. |

## Privacy request handling

DataPrivacyRequest records authenticated subject, verification, request type, reviewer, owner subtask status, holds, decision and completion. Export assembles owner-scoped data into a restricted expiring File. Deletion/anonymization is evaluated per owner; a request does not trigger a cascade. Retained financial, consent, security and audit evidence may need minimization, restriction or a documented exception after legal review.

No retention period, named-law compliance claim, automatic deletion job or production legal hold process is approved here.
