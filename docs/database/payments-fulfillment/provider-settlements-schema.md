# Provider settlements schema

`PaymentSettlement` represents a provider's settlement/batch statement for one provider account and settlement currency/date/period. `PaymentSettlementItem` imports individual provider entries: captured transactions, refunds, chargebacks, fees, reserves, adjustments or payouts, each with source provider reference, gross/fee/net signed amount as appropriate, currency and status. A settlement item maps to a local transaction/refund/dispute where possible. Preserve the provider source identity and import fingerprint to prevent duplicate import.

Settlement is evidence that the provider grouped/transferred funds; it is not another customer PaymentTransaction and must not inflate paid totals. Fees are provider costs, not reductions to customer order price. Mixed currencies require separate currency totals and a documented conversion/FX source before any cross-currency arithmetic.

Imports are staged, validated and committed idempotently. Duplicates resolve to the existing item; conflicts or missing references are held for reconciliation. Settlement timing, payout accounts, fees, reserve treatment, FX and accounting are unresolved. This model does not introduce a general ledger or accounts payable.
