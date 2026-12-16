# Payment Allocations

`PaymentAllocation` (`payment_allocations`) allocates verified captured/collected value to a typed obligation: Phase 4.8 Order total, Custom Creations accepted deposit milestone (future owner), remaining balance, or approved OrderRevision delta. Fields: UUID PK; Payment and PaymentTransaction FKs; exactly one typed target (Order, CustomQuoteRevision, OrderRevision); amount/currency; status; allocation operation key; created/reversed timestamps; optional reversal allocation FK. Avoid an open-ended polymorphic target.

Allocation cannot exceed the successful captured/collected, unrefunded, unallocated source transaction amount; reversed allocations are append-only and restore availability once. It cannot exceed the target obligation balance. Currency matches Payment/Transaction/target. These cross-row invariants need a transaction with deterministic lock order on Payment/target and a unique source allocation operation, not a standalone row CHECK. Partial allocation is allowed only if approved. Split tender is not implied.

Do not call allocation a ledger or count it as a new payment transaction. Refunds reference original transaction and allocations. Index by payment, transaction, typed obligation and status/time. OQ-FIN-001/004/005, OQ-CUSTOM-002, OQ-SALES-003; NFR-CONC-001/TX-001/IDEMP-001.
