# Supplier Performance and Reporting Measures

> **Status: Proposed read-model definitions.** No KPI is stored as an authoritative mutable Supplier field and no target/SLA is approved.

## Candidate measures and denominator definitions

| Measure | Candidate calculation | Caveat/owner decision |
| --- | --- | --- |
| Committed PO count/value | Count/sum of latest committed revision totals in reporting period, grouped by supplier/currency | Canceled or superseded amendments require one explicit commitment basis; do not sum every revision. |
| Received value | Sum final accepted receipt quantity × committed revision unit price, in same currency | Does not establish payable or landed inventory cost. Unaccepted/rejected quantities excluded. |
| On-time delivery rate | Quantity-weighted committed quantity received on/before its revision expected date ÷ committed quantity due in period | Define delivery date (first vs full receipt), grace window, supplier-caused exclusions and expected-date amendments. |
| Fill rate | Accepted quantity by agreed due cutoff ÷ committed quantity due for that revision line | Report rejected and pending separately; do not count excess deliveries above commitment as fulfillment. |
| Quality acceptance rate | Accepted inspected quantity ÷ inspected delivered quantity | Exclude pending; report uninspected fraction and quality protocol to avoid a misleading 100% rate. |
| Rejection rate | Rejected inspected quantity ÷ inspected delivered quantity | Reinspections count only the current effective inspection result, not superseded attempts. |
| Average lead time | Weighted elapsed time from committed_at to first accepted delivery or full completion | Decide first/full, calendar/business days and partial-delivery weighting. |
| Return rate | Dispatched return quantity ÷ accepted receipt quantity for eligible cohort | A replacement/credit is not a return unless physical stock was dispatched back. |
| Outstanding exposure | Committed quantity less final accepted/rejected/cancelled disposition, by current committed revision | Pending inspection and disputed quantities remain separate. |
| Supplier price trend | Compare approved SupplierPriceHistory by supplier item/currency across effective dates | Compare like unit/package and currency; never compare incompatible unit prices. |

Zero denominator returns NULL/“not enough data”, not zero or 100%. Currency totals stay separated unless Finance-approved FX rules exist. Reporting periods use UTC or a documented business-zone convention. A report must show the as-of time and data freshness for any projection.

## Ownership and storage

Supplier holds only operational master facts, not totals, acceptance rate, order count, average lead time, outstanding balance, or “quality score.” Analytics may materialize projections only with source references, refresh semantics and reconciliation. Finance determines purchase spend/accounting; Inventory owns valuation; Procurement owns source documents. Administrative access is permission-scoped, branch filters are server-side, and data does not leak through public APIs.

**Trace:** FR-PROC-001/004; FR-INV-004/008; BR-INV-004/008/012; WF-008/009; OQ-PROC-001/002, OQ-INV-004/005/006, OQ-FIN-001/002, OQ-AUD-001/002.

