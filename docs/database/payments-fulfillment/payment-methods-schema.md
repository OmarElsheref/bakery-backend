# Payment Methods

`PaymentMethod` (`payment_methods`) is an operator-configured catalog of methods, not a provider. Proposed fields: UUID PK; stable unique `code varchar`; English/Arabic display names; `category text`; `channel text` (`ONLINE`/`OFFLINE` candidate); enabled flag; display order; optional minimum/maximum `numeric(p,s)`; creation/update UTC timestamps. Supported currencies, fulfillment methods, and optional `PaymentProvider` capability link use normalized association rows only if the product requires multiple values; no comma-delimited codes or JSON array for constraints.

Candidate codes CARD, MOBILE_WALLET, CASH_ON_DELIVERY, CASH_ON_PICKUP remain illustrative; no method is enabled by this design. Provider support is account/capability-specific. Amount bounds and currency must match the selected method, branch configuration, provider capability and accepted PriceQuote. Use an explicit currency code and exact decimal; scale awaits OQ-FIN-001. A method cannot make branch serviceable or prove payment success.

Retire methods rather than deleting those referenced by Payment. Unique code; display-order index for enabled rows; check min <= max and nonnegative bounds. Public responses expose bilingual name and enabled options only, never provider/account configuration. Trace FR-FIN-001 APPROVED, FR-FIN-006 TBD, OQ-FIN-001/003, OQ-FUL-001.
