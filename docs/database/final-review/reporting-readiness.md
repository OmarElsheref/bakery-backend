# Reporting and analytics readiness

**Status: operational reporting design review.** No warehouse, reporting service, materialized view, or formal accounting system is created here.

| Report | Authoritative source | Snapshot/history requirement | Reconciliation and access |
|---|---|---|---|
| Sales and order performance | Sales Order, OrderItem, OrderRevision, price components | Confirmed commercial snapshot and status history | Reconcile totals/discounts/refunds; branch and role scope |
| Revenue and collected payments | Finance transactions/allocations/settlements and cash custody | Transaction time, currency, provider reference | Separate order value from captured/settled cash; Finance sign-off |
| Product and branch performance | Sales lines joined to Catalog identity and branch scope | Preserve sold labels and price snapshots | Current catalog edits must not rewrite history |
| Inventory valuation | Inventory ledger/lots plus approved valuation policy | Cost layers and movement timestamps | FEFO allocation differs from financial costing; accounting approval |
| Stock movement and availability | Inventory operations/movements/reservations/balances | Immutable movement evidence | Reconcile projections to ledger; exclude unavailable/quarantined/expired quantities |
| Waste and expiry | Inventory disposal/waste evidence | Lot, reason, quantity, actor, timestamp | Branch permissions and reason review |
| Supplier and procurement | Procurement supplier items, PO revisions, receipts/returns | Supplier price history and receipt evidence | Distinguish ordered, received, rejected, returned, paid |
| Production efficiency | RecipeVersion, ProductionBatch, actual consumption/output/waste | Released recipe and actual batch facts | Planned vs actual; no unsupported yield assumptions |
| Ingredient consumption and COGS | Inventory consumption and costing method; Sales sold snapshots | Historical units, conversion, cost source | Costing and COGS policy require accounting decision |
| Payment/refund reconciliation | Finance provider events, transactions, allocations, refunds, settlement/cash | Immutable external references and event dedupe | Webhook receipt is not settlement |
| Customer activity | Identity/Customer and Sales/Engagement | Consent and deletion/anonymization state | Minimize PII; apply purpose and role scope |
| Loyalty and promotion | Marketing ledger/redemption and Sales snapshots | Versioned rules and immutable entries | Reconcile awards/redemptions and discounts |
| Custom quotation conversion | QuotationVersion, acceptance, Sales order link | Exact accepted terms and revision lineage | No duplicate deposit total |
| Fulfillment and support | Fulfillment handoff/status and Support history | Attempt times, branch and promised window | Restrict address/contact and support notes |
| Content, notifications, audit | Publication revisions, delivery attempts, AuditEvent | Scheduled/published and event times | Enforce audit query scope and consent |

Derived aggregates need a named source, deterministic calculation, freshness target, and reconciliation query before implementation. The design does not claim formal accounting compliance or reporting performance.

