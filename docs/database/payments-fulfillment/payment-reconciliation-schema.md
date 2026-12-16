# Payment reconciliation schema

`PaymentReconciliation` is a run/header scoped to provider account, source period, currency, started/completed times, actor/job, status and totals. `PaymentReconciliationItem` compares one external provider transaction/settlement row with a local PaymentTransaction, Refund, Dispute or unmatched candidate. Store expected/observed amount and currency, matching keys, discrepancy category, resolution status, reviewer, and resolution reference. Reconciliation evidence is append-only or versioned; never overwrite the imported statement to make it match.

The process compares local verified attempts/transactions with provider status and settlement evidence, classifies missing local events, missing provider events, duplicate references, amount/currency mismatch, late arrival, fees, refund or chargeback differences, and records a controlled resolution. It does not post a GL journal, choose revenue recognition, or silently create customer payments. Finance owns resolution; analytics consumes reconciled facts.

An import/run is idempotent by account + provider source batch/statement identity and content digest. Locking/deduplication prevents duplicate posting. Reconciliation frequency, tolerances, accounting currency and escalation remain OQ-FIN-001/003/005/007 and OQ-AUD/OPS decisions.
