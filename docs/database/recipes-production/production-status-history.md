# Production Status History

`ProductionStatusHistory` is the append-only operational event stream for ProductionOrder, ProductionBatch, schedule, quality disposition and rework lifecycle projections. It stores UUID, sequence, typed nullable FKs `production_order_id`, `production_batch_id`, `production_schedule_id`, optional quality check/rework FK, old/new domain state, actor User, reason code/text, occurred_at UTC, request/idempotency key and related typed operation FK. Exactly one owner FK is required per event kind; do not store an unvalidated generic entity ID.

Unique `(owner_id,sequence)` within its typed owner and unique idempotency key. Actor FK RESTRICT. Corrections append a compensating status event with reason; no delete or mutation. History is operational explanation, not the future centralized security Audit log or Pino request logs. The action owner emits a safe audit event through the existing Audit contract; sensitive recipe/cost details are not copied unnecessarily.

A current status column is an atomically maintained projection. The history is authoritative for transitions and can reconstruct prior state. Retention/immutability period and privileged audit reader remain OQ-AUD-001/002 and OQ-DATA-001. Trace BR-AUD-001, NFR-LOG-002, NFR-DATA-002.
