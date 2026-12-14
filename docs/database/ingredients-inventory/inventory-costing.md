# Inventory Costing and Valuation Policy

> **Status: MWA is a proposal only, subject to accountant approval.** BR-INV-012 remains TBD; OQ-INV-005 remains OPEN.

## Methods considered

| Method | Description | Design consequence |
| --- | --- | --- |
| Moving weighted average | Recalculate average on valued receipt | Candidate initial method; requires serialized item/currency update |
| FIFO financial costing | Assign oldest cost layers to issues | Requires immutable cost layers; distinct from FEFO physical pick |
| Standard cost | Approved standard plus variance | Requires effective standard version and variance policy |
| Specific identification | Preserve exact lot/serial cost | Fits traceable lots; higher operational effort |

Candidate scope is business-wide per item/currency; branch valuation remains open. Never mix currencies in one average. Accounting currency, exchange rate source/date, rounding, tax, landed-cost allocation, invoice matching and posting periods belong to Finance and OQ-FIN-001/002. Procurement price history is not inventory valuation.

## Candidate moving weighted average

For existing quantity Q and value V, incoming quantity q at unit cost c:

New quantity = Q + q. New value = V + (q × c). New average = New value / New quantity. Physical receipt with no approved valuation does not invent zero cost; it is financially unresolved.

Illustration only: 10 kg at 100 EGP/kg has value 1,000. Receive 5 kg at 130 EGP/kg (650). Result: 15 kg, value 1,650, average 110 EGP/kg. Issue 3 kg snapshots cost 330; remaining value 1,320. Zero-stock reset and residual value are decisions for Finance.

### Operation treatment candidates

- Opening balance requires approved quantity, value and provenance.
- Purchase receipt adds accepted quantity at defined acquisition cost; supplier quote is not automatically invoice valuation.
- Later supplier price does not rewrite posted cost.
- Freight/tax/landed cost allocation is defined by Finance. Late adjustments append a linked valuation correction, preserving original history.
- Transfer moves quantity with its chosen cost snapshot, not a new purchase cost.
- Production consumption/output and manufacturing cost evidence are documented in [Phase 4.7](../recipes-production/inventory-valuation-integration.md); valuation and WIP policy remain Finance/Inventory decisions.
- Waste/expiry removes value only at approved disposal; quarantine alone changes no physical quantity/value.
- Purchase return uses defined historical/return basis; customer return needs quality and accounting policy.

Cost snapshots used by production/sales are immutable; later purchase costs cannot rewrite historical cost of goods sold. No GL, tax, or restatement policy is invented. Trace: FR-INV-008 TBD, BR-INV-012 TBD, FR-PROD-003 PROPOSED; OQ-INV-005 and OQ-FIN-001/002 OPEN.
