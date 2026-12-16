# Payment disputes schema

`PaymentDispute` models a provider/card-network dispute or chargeback separately from customer-requested refunds. Suggested data: provider account, unique provider dispute ID, original PaymentTransaction, dispute category/reason code, amount/currency, provider deadline/received/resolved timestamps, status, evidence-submission references, outcome, and safe metadata. Use a separate append-only `PaymentDisputeStatusHistory` or a clearly specified audit event stream if lifecycle transitions require queryable history.

Dispute amounts can overlap refund requests and settlement deductions; lock and reconcile the underlying capture when computing collectible/refundable balances. A chargeback is a provider-confirmed financial event, never a mutation of the original capture. Store evidence by secure media/document reference with access control and retention, not arbitrary duplicated payloads. Do not store card data or sensitive evidence in logs.

Dispute response deadlines, accounting/tax effect, evidence lifecycle, permission and retention policies are not established by these schema proposals. They require Finance, Legal/Privacy and Operations decisions; source requirements do not approve a chargeback workflow.
