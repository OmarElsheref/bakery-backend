# Deposit and order integration

## Recommended conversion timing

Recommended proposal: after a valid customer acceptance, call Sales once to create a **pending/unconfirmed Sales Order** tied to the acceptance and exact quotation version. Use an existing Sales lifecycle state if it can represent awaiting required payment; otherwise Phase 4.8 must approve a compatible state before implementation. The Order is not a confirmed production order. No production job, stock hold, or capacity promise follows from quote acceptance alone.

Finance owns a Payment obligation and all verified PaymentTransaction/PaymentAllocation rows. A deposit is the sum of eligible verified allocations linked to the order/obligation, not a custom-order balance field. Failed attempts do not count as collected. Partial payment can reduce remaining due only under approved terms. Duplicate callbacks reuse Finance idempotency/provider-event handling. Late/ambiguous payments are reconciled by Finance and do not silently confirm expired/cancelled quotations.

The Sales conversion command uses quotation acceptance ID as a stable idempotency source and a unique link from acceptance to Order; it creates one immutable Order/OrderItem snapshot. If retries cross domain boundaries, write local outbox facts and use idempotent compensation/recovery, not one distributed transaction. The exact Order creation/confirmation boundary, deposit amount, percentage, deadline, refund, cash handling, and cancellation are open.

After required verified payment and fresh feasibility, authorized coordinators may request Sales confirmation and Production capacity reservation; Inventory and Production retain their own ledgers. A post-acceptance change is a new quote version and acceptance plus a Sales OrderRevision if already converted. Refunds follow Finance's Refund facts; no duplicate quotation deposit refund or balance entity is introduced.

**Trace:** FR-CUSTOM-003 PROPOSED; BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..004, OQ-SALES-003, OQ-FIN-001..007, OQ-PROD-003/004 OPEN.
