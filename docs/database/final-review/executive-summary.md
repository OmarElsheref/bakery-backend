# Executive summary

Phase 4.12 consolidates the repository's database design documentation from Phase 4.1 through Phase 4.11. The review found all ten expected entity dictionaries and their domain ERDs. Phase 4.1 supplies standards, not entities. Current source dictionaries contain 327 unique entity names. The existing ERDs describe 589 edge occurrences, consolidated to 580 unique relationship assertions with their source links retained.

The design baseline is **CONDITIONALLY_READY for owner review**. PostgreSQL/Prisma infrastructure planning may be considered separately from business tables, but no database standard, schema, migration, or business policy is approved by this review. Affected business migrations remain blocked until the cited owner questions and type/version choices are resolved.

## Main consolidated decisions

- Identity owns credentials, sessions, consent evidence, and permission grants; Organization owns employees, branch membership, and branch records.
- Product owns definitions and option configuration; Sales owns accepted prices and order snapshots; Inventory owns physical quantities and movements; Production owns recipes and work evidence.
- Finance owns obligations, verified transactions, payment allocations, refunds, settlement, and cash facts. Custom quotations do not maintain a second deposit balance.
- Branch assignment is not authorization. EmployeeBranchAssignment determines operational membership; UserRoleAssignment supplies a permission grant.
- NotificationPreference does not replace Identity UserConsent. SecurityEvent, business AuditEvent, domain status histories, financial/inventory ledgers, outbox, and job tracking serve different purposes.
- File/FileVersion is the proposed single owner of binary storage metadata. Typed domain associations retain media, supplier-document, order-document, support, and delivery-proof meaning.
- Phase 4.8 DomainEventOutbox and IdempotencyKey remain the shared proposal. Job-run tracking is separate; at-least-once delivery plus consumer deduplication is proposed, not exactly-once external behavior.
- Snapshots and append-only histories are retained where they preserve accepted commercial, production, financial, inventory, consent, or audit evidence.

## Readiness limits

The column dictionaries vary in detail. Some define explicit types, defaults, and nullability; others group fields or defer precision and lifecycle. The canonical data dictionary preserves source evidence and marks missing details; it does not fabricate a deployable schema. Prisma and PostgreSQL versions are not pinned or installed, so compatibility is version-specific and deferred to Phase 5.

Business decisions still open include identity/session policy, branch pricing, inventory units and costing, production capacity, tax/currency/rounding, payment/refund rules, coupon and loyalty policy, quotation expiry/deposits, review eligibility, consent/channel rules, file security/retention, audit authority, privacy outcomes, and operational recovery targets.

See the [entity registry](database-entity-registry.md), [findings register](findings-and-resolutions.md), and [readiness report](database-design-readiness-report.md).
