# Cash collections schema

`CashCollection` links one customer cash receipt to a Finance Payment/typed Order obligation and, where relevant, CashSession, Fulfillment, DeliveryAttempt or pickup handoff. It records exact amount/currency, collector, collection timestamp, collection channel (`counter`, `pickup`, `cash_on_delivery` candidates), receipt/reference and idempotency identity. Unique collection operation prevents duplicate receipts after retry. A cash collection creates one verified `PaymentTransaction` and allocation in the same Finance transaction.

COD is not collected when the order is dispatched; collection is recorded only at actual handoff. A later cash-to-register/branch transfer is a custody movement and must reference the original collection, never another customer payment. If customer pays less or more, follow a defined exception workflow; do not silently modify the order total or issue change without cash facts.

Refund in cash requires an approved Refund and a separate authorized cash-outflow movement tied to the refund. Collection amount/currency and receipt history are immutable. COD eligibility, amount limits, change, customer signature, partial payment and order cancellation remain OQ-FIN-005/006/007 and OQ-FUL-003.
