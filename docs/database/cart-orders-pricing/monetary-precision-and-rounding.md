# Monetary Precision and Rounding

Use PostgreSQL exact `numeric(p,s)` plus an explicit uppercase ISO 4217 `currency_code`. Never use `real`, `double precision`, JavaScript binary `number` arithmetic, or locale-sensitive PostgreSQL `money`. Candidate `numeric(24,6)` is an illustrative intermediate range only; Finance must approve maximum magnitude, scale, currency set, display scale, rounding mode, tax treatment and point of rounding (OQ-FIN-001/002). EGP is not confirmed.

Application arithmetic must preserve decimal strings or use an exact decimal library. All components of a quote/order must share currency; reject mismatch rather than converting silently. Do not switch to integer minor units until supported currencies and their scales are approved. Historical confirmed amounts are never rescaled or re-rounded after the fact.

For proportional order discount allocation, candidate method: calculate exact shares; round each to the approved minor unit; distribute residual units by descending fractional remainder with stable `order_item_id` tie-break; store allocated amounts so their sum exactly equals original discount. The method is not approved. Tax allocation has a separate Finance-defined basis.

Illustration only: eligible line bases 100 and 50, total discount 10, exact proportional shares 6.666… and 3.333…; at a hypothetical 2-decimal scale, allocation could be 6.67 and 3.33. This does not approve any currency or scale. Refer to [Phase 4.1 data types](../data-types.md).
