# Production Reporting Data and Formulas

Every report names branch/time window, status inclusion, currency, UOM, denominator and as-of time. Exclude drafts/voided records unless explicitly reporting them. Do not combine unrelated product units or currencies.

| Measure | Formula/source |
| --- | --- |
| Total/completed/pending orders | Count ProductionOrder once by created/due/closed instant and selected lifecycle dimensions |
| In-progress batches | Count batches whose execution state is active at as-of instant |
| Output / accepted / rejected | Sum corresponding ProductionBatchOutput base quantities by one InventoryItem/output UOM |
| Yield vs plan | accepted / planned target * 100, plan > 0 |
| Quality acceptance | accepted / inspected quantity * 100, inspected > 0 |
| Material variance | (actual issued - returned - planned gross) in same item/base unit; percent undefined at zero plan |
| Production cost variance | actual - approved estimate, same batch scope/currency; percentage undefined at zero estimate |
| Estimated/actual unit cost | allocated total / planned or accepted output when denominator > 0 |
| Workstation/equipment utilization | occupied capacity-time / available capacity-time under one approved capacity unit/window |
| Labor utilization | assigned productive minutes / available scheduled minutes; cannot be calculated until roster source exists |
| Lead time | actual start -> actual completion; report queue time separately from active time |
| On-time completion | completed by approved due instant / eligible completed orders |
| Waste value / rework rate | Inventory waste source valuation, no duplicate; rework batches / eligible first-pass batches |
| Capacity availability/bottleneck | rule capacity less peak overlapping allocations; bottleneck is the minimum compatible resource capacity |
| Estimated gross margin | accepted Sales revenue snapshot minus allocated manufacturing cost; Sales/Finance owners and tax treatment required |

Late cost data creates a new summary revision. No dashboard/API or accounting profit measure is implemented. No net profit is derived from manufacturing cost alone. Index source facts by branch/date/status/output/lot and cost currency/date. Trace FR-PROD-002/003, BR-PROD-002/004; OQ-PROD-003/004, OQ-INV-005, OQ-FIN-001/002.
