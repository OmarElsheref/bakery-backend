# Payment Domain Boundaries

Sales owns accepted order amount, currency, discounts, fees, tax basis snapshot and commercial cancellation/return facts. Finance owns payment obligation, attempt, authorization/capture/void/refund transaction, cash collection evidence, provider settlement and payment reconciliation. Fulfillment owns service execution and status. Cash Management, within Finance operations, owns physical custody transfers and register counts.

`Payment` represents an amount requested against an Order for a purpose; it is not an accounting receivable or general-ledger entry. `PaymentTransaction` is an immutable record of a verified customer/provider financial event. A provider settlement is a later transfer/matching fact, not a second customer payment. Cash handover transfers custody and must not create another `CASH_RECEIPT`. Finance calculations do not overwrite Order or mutate stock.

Order remains commercial authority; its Phase 4.8 `OrderFinancialSummary` is a view and cannot become the payment ledger. Payment exposes a safe status/reference read model to Sales. The customer-facing order/payment state does not merge with fulfillment, inventory, or production state. No invoice numbering, tax engine, recognized-revenue calculation, or GL is designed absent Finance approval.

Trace: FR-FIN-001..006, BR-FIN-001..007, BR-SALES-003/005, NFR-DATA-002, NFR-TX-001; OQ-FIN-001..007.
