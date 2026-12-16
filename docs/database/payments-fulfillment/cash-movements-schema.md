# Cash movements schema

`CashMovement` is an append-only custody ledger row with exact amount/currency, direction or signed amount convention, movement kind, source and destination typed custody references, related collection/refund/handover/session, actor, timestamp, reason, idempotency identity and optional counted evidence. Exactly one defined source and destination are required for transfers; collection/outflow use explicit external-customer/refund endpoints. Prefer enum/typed columns or subtype tables over arbitrary table-name + ID polymorphism.

Movement kinds distinguish opening float, customer collection, transfer in/out, bank drop, cash refund, approved expense/adjustment and correction. Collection is linked to a PaymentTransaction; a handover only moves custody. Reversal is a compensating movement referencing the original; rows are never edited or deleted.

Expected balance is calculated per custody endpoint/session and currency from opening plus signed movement facts. Concurrency locks the active session/custody account and enforces sufficient cash for outflows if policy disallows negative balance. Offline/delayed handover and discrepancy rules remain open under OQ-FIN-005/007 and OQ-AUD-001.
