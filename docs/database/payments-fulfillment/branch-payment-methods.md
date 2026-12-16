# Branch Payment Method Configuration

`BranchPaymentMethod` (`branch_payment_methods`) associates one existing Organization Branch with one global PaymentMethod. Fields: UUID PK; branch and method FKs; enabled state; optional min/max amount/currency restrictions; allowed fulfillment type scope; optional provider-account FK; effective start/end instants; actor/timestamps. Unique branch+method+effective scope; checks for valid interval and bounds. A provider account must support the method, currency and branch at the transaction instant; enforce same-branch scope transactionally or with composite unique/FK keys.

Do not copy global labels, category or method capabilities. Staff cannot bypass disabled branch mapping. No branch is silently selected by payment method. Use an effective-dated row for changes; retain past payment references. `RESTRICT` referenced Branch/PaymentMethod/ProviderAccount; archive after no active use. Index active mapping `(branch_id, enabled, effective_from, effective_to)` and lookup by method.

Exact branch cash/online availability and staff authority remain OQ-FIN-003/005 and OQ-ORG-003/004. Trace FR-FIN-001, BR-FIN-001, OQ-FIN-001/003/005.
