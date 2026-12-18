# Data retention policies

RetentionPolicy is a proposed versioned policy record: UUID; data_category code; owner domain; trigger code (closure, last activity, publication, event time); duration interval or reviewed legal schedule reference; action (ARCHIVE, ANONYMIZE, DELETE_AFTER_HOLD, KEEP); legal_hold applicability; effective range; policy version; approver/owner; rationale; created_at. Unique category/version and effective interval rules. No numeric period is approved by this phase.

Apply retention by data owner, not one global cascade. Consider profiles/addresses; orders/payments/refunds; quotations/custom requests/attachments; reviews/reports; support messages; device tokens; notification deliveries; security/audit events; outbox/processed events; job history; file versions. Preserve financial/audit records where required while limiting unrelated personal fields. Retention of a file requires checking every typed association and hold.

Legal hold suspends deletion by category/resource under authorized reference. Policy change is versioned and non-retroactive unless explicitly approved. Every retention action is previewable, scoped, idempotent, logged/audited, and reversible where possible; destructive automation is future work and excluded here. Resolve OQ-DATA-001, OQ-AUD-001, OQ-FIN-002/007, and OQ-OPS-002 before finalization.

**Trace:** FR-CUS-004 PROPOSED, FR-CUSTOM-004 TBD, FR-AN-002 PROPOSED; OQ-DATA-001, OQ-AUD-001, OQ-OPS-002 OPEN.
