# Proposed Data Lifecycle Conventions

> **Status: PROPOSED — owner review required.** Retention periods, deletion rights, audit immutability, and legal/accounting obligations are not selected here.

**Phase 5.6.1 foundation exception:** The owner approved DB-generated creation instants, trigger-managed `updated_at`, explicit lifecycle/history preservation, and RESTRICT FK actions for the eight foundation models. This is not approval of indefinite personal-data retention, anonymization/deletion policy, or a particular status vocabulary. See the [foundation specification](final-review/foundation-schema-final-specification.md) and [remaining decisions](final-review/foundation-schema-remaining-decisions.md).

## Lifecycle stages

For each future entity, document its owner, creation source, allowed state changes, retention class, deletion/archive behavior, and whether it is historical evidence. A lifecycle can include creation, correction, archival, anonymization, and final deletion; not every record needs every stage. Do not use a generic `deletedAt` to represent cancellation, expiry, inactive status, legal hold, and privacy deletion at once.

## Creation and update timestamps

The proposed common fields are `created_at` and, for mutable records, `updated_at`, stored as timezone-aware instants and supplied/handled consistently in UTC. For append-only events, record the event time separately from ingestion/recording time when the distinction matters. A domain event timestamp is not necessarily identical to the moment the database row was inserted.

Choose one timestamp authority per field:

- database defaults/triggers provide consistent time across every writer but add database-specific behavior and testing needs; or
- application/ORM values are portable and testable at the use-case boundary but can be omitted or bypassed by raw writers.

Prisma's `@updatedAt` behavior is ORM-side in supported versions, so raw SQL writers need another mechanism if the invariant must apply to all writers. Do not mix both authorities without an explicit precedence. `created_at` should not change during ordinary updates; historical event timestamps are immutable except through audited correction.

## Soft deletion, archival, and anonymization

Hard delete is the simplest model for disposable drafts and dependent link rows when no retention duty or history exists. Soft delete supports recovery or hides records from normal reads, but complicates uniqueness, referential actions, authorization, and query correctness. Archival moves or marks older records for operational/storage reasons and does not automatically satisfy a deletion request. Anonymization removes or irreversibly de-identifies personal data while preserving non-personal financial facts where legally permitted.

Proposed safeguards:

- Make soft deletion opt-in by entity with a documented reason and query default; avoid adding `deleted_at` to every table.
- Do not soft-delete orders, payment facts, stock movements, loyalty ledger entries, or audit evidence as a generic correction mechanism. Use status, reversal, redaction, or legally reviewed retention procedures.
- Keep personal identity/profile data separable from immutable business facts where practical, so a reviewed anonymization process can remove or replace personal attributes without deleting required transaction history.
- Treat customer addresses, preferences, uploaded references, authentication factors, tokens, and analytics data as separate retention classes; their life spans may differ.
- Ensure every default query excludes soft-deleted rows where policy requires it, and enforce authorization before returning archived/history records.

No retention period is proposed as approved policy. OQ-DATA-001, OQ-AUD-001/002, OQ-CUSTOM-004, OQ-ID-003/004/007, and applicable legal/accounting review must define periods, legal hold, deletion requests, and evidence.

## Immutable history and corrections

Where history matters, preserve the original fact and record a linked correction/reversal with actor, reason, time, and approval evidence as approved. Do not silently edit paid order totals, completed stock movement quantities, accepted quotation terms, or audit events. Derived current balances may be recomputed from events or cached with reconciliation. Access to corrections is a permission and audit concern, not merely a column update.

## Retention and purge jobs

Before creating a scheduled purge, identify the data classes, legal basis, dependency graph, expected volume, batch size, lock impact, retry behavior, observability, and recoverability. Use bounded resumable batches, a stable cutoff, and a dry-run/reporting mode for destructive retention operations. A purge should be idempotent and must honor legal hold. Ensure replicas, backups, search indexes, exports, logs, and object storage are included in retention semantics; deleting a primary row does not erase every copy.

## Backups and recovery

Backups must be access-controlled, encrypted, monitored, and periodically restored in a controlled environment. A backup that has never been restored is not demonstrated recovery. Define RPO/RTO, point-in-time recovery, retention, key management, and restore ownership from OQ-OPS-002 and business criticality; this phase invents no values. Restored personal data and deleted records need a documented reconciliation/purge procedure before the system returns to service.

## References

- [Open business questions: retention and audit](../business/open-questions.md)
- [PostgreSQL date/time types](https://www.postgresql.org/docs/current/datatype-datetime.html)
- [PostgreSQL backup and restore](https://www.postgresql.org/docs/current/backup.html)

### Phase 4.11 forward reference

Phase 4.11 proposes per-domain RetentionPolicy and DataPrivacyRequest records plus centralized File metadata/holds. It sets no retention durations or legal outcomes. Financial, security, consent, audit, and attachment records may have different owner/legal retention requirements; no global cascading deletion is allowed. OQ-DATA-001, OQ-CUSTOM-004, OQ-AUD-001, and OQ-OPS-002 remain open.
