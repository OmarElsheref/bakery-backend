# Inventory Reporting Requirements and Formulas

> **Status: Derived reporting contract.** No KPI columns or dashboards are implemented.

| Report | Candidate formula/source | Guardrail |
| --- | --- | --- |
| On hand by branch/warehouse/location | Sum StockBalance.on_hand by join to location/warehouse/branch and item | Show base unit and quality split |
| Available | AVAILABLE on-hand − reserved | Exclude blocked states and ineligible expiry |
| Reserved | Outstanding allocations, reconciled to balance reserved | Do not count consumed/released |
| Quarantined | Sum on-hand in QUARANTINED/PENDING/REJECTED/DAMAGED states | Do not subtract again from available |
| In transit | Balance in controlled transit locations grouped by open transfer | Never show as branch available |
| Total inventory value | Sum valued eligible/blocked balance × policy-selected cost basis | Currency and valuation scope explicit; no mixed currency |
| Low/out of stock | Compare inventory position to active reorder rule | State demand window and pending receipts |
| Near/expired lots | Lot expiry against branch-local today and configured warning days | Perishable only; missing expiry reported separately |
| Aging/turnover | Age by received/production date; turnover = cost of consumed goods / average inventory value for period | Finance-approved cost basis and date range |
| Movements | Immutable entries by item/location/lot/type/time/source | Respect branch and cost permissions |
| Consumption/waste | Posted production consumption or waste records by base unit, period and reason | Do not double-count production input and process scrap |
| Count accuracy | Absolute physical variance / book quantity, with explicit zero denominator rule | Separate recount-final result from rejected attempts |
| Transfer discrepancy | dispatched − accepted − explicitly dispositioned | Pending stays in transit |
| Cost history | InventoryCostHistory by item/scope/currency/time | Historical snapshots, no rewrite |
| Reorder recommendation | Formula in reorder-rules doc | No automatic purchase order |

Never sum KG and pieces as one quantity. Aggregate only same item/base unit or convert through a versioned exact approved conversion. Dashboard projections/materialized views may later accelerate reads but are not authoritative and require refresh/reconciliation rules. Analytics domain owns cross-domain reporting. Permissions distinguish branch quantity from confidential cost. Date ranges/timezones must be explicit.

Trace: FR-INV-002/003/007/008; FR-PROD-002/003; BR-INV-011/012; OQ-INV-005/006; NFR-PERF-001/002, NFR-SEC-001..005.
