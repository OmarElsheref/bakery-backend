# Phase 4.5 Requirements Traceability

> Existing source classifications are preserved. Proposed schema details do not accept a policy or close an open question.

## Functional requirements

| ID | Existing class | Phase 4.5 response |
| --- | --- | --- |
| FR-PROC-001 | PROPOSED | Supplier, contact/address/document, supplier item and effective supplier price history are modeled; identity requirements and price approval stay open. |
| FR-PROC-002 | PROPOSED | Branch-scoped PO aggregate, stable lines, immutable revisions, actor and approval policy/decision evidence are modeled. |
| FR-PROC-003 | PROPOSED | PO-backed GoodsReceipt, inspection, discrepancy and idempotent accepted-quantity Inventory handoff are designed; direct receipt remains unresolved. |
| FR-PROC-004 | PROPOSED | Ordered, delivered, accepted, rejected, pending and unreceived quantities are distinct; terms/revisions/receipts remain historical. No final status enum is imposed. |
| FR-INV-001 | APPROVED | Full inventory business direction is preserved; Procurement stores no stock balance, movement, reservation or lot master. |
| FR-INV-002 | PROPOSED | Branch/location scope and future compatible units/conversion snapshot are referenced; Ingredient/UOM/location models are Phase 4.6. |
| FR-INV-003 | PROPOSED | Inventory owns immutable stock movements; receipt/return uses idempotent owner contract. |
| FR-INV-004 | PROPOSED | Supplier lot and expiry evidence is supported; Inventory owns lot lifecycle and FEFO. |
| FR-INV-005/006 | PROPOSED | Reservation/oversell rules remain Inventory/Sales; returns require owner-owned quantity locks. |
| FR-INV-007 | PROPOSED | Low-stock alert projection is outside Procurement. |
| FR-INV-008 | TBD | Costing, supplier price treatment, landed cost, negative-stock exceptions, and conversion rounding remain unresolved. |

## Business rules, workflows and authorization

| ID | Existing class | Design response |
| --- | --- | --- |
| BR-INV-001/002/003/004 | PROPOSED | Branch/location stock, movement, negative policy, lots/expiry remain Inventory-owned. Procurement sends only inspected accepted quantities. |
| BR-INV-005/006/007 | PROPOSED | Reservation, concurrency and branch transfer remain external Inventory/Sales contracts. |
| BR-INV-008/009/010 | PROPOSED | PO reconciliation, reasoned exceptions, compatible units, and distinct damage/expiry/waste facts are represented; tolerance and conversion are open. |
| BR-INV-011 | PROPOSED | Low-stock alerts are not stored by Procurement. |
| BR-INV-012 | TBD | No inventory costing method or landed-cost allocation is selected. |
| BR-ORG-003 | PROPOSED | Every PO/receipt/return is branch-scoped; server checks use Phase 4.2 RBAC and Phase 4.3 EmployeeBranchAssignment/Branch, not client scope or job title. |
| BR-AUD-001 | PROPOSED | Supplier, approval, receiving, discrepancy and return events retain actor/action/target/branch/time/reason where applicable; centralized audit policy remains open. |
| WF-008 | PROPOSED | Purchasing draft→approval→commitment→supplier fulfillment is mapped; no PO commitment writes stock. |
| WF-009 | PROPOSED | Delivery→inspection→accepted quantity→idempotent Inventory posting is mapped; pending/rejected amounts remain unavailable. |
| NFR-SEC-001/003, NFR-DATA-001/002, NFR-TX-001, NFR-CONC-001, NFR-IDEMP-001 | PROPOSED | RBAC, composite integrity, historical terms, transaction/concurrency/idempotency requirements are assigned to future application/database boundaries. |
| DEC-002, DEC-006 | APPROVED | Single business/multiple branches and broad inventory direction are retained; no tenant ID or independent inventory source is added. |

## Open question trace

| OQ | Current status | Database impact |
| --- | --- | --- |
| OQ-PROC-001 | OPEN | Supplier onboarding/suspension, price approval, PO authority, thresholds, amendment and close permissions. |
| OQ-PROC-002 | OPEN | Short/excess/substitute/damaged/rejected quantities, tolerances, direct receipt and discrepancy resolutions. |
| OQ-ORG-003 | OPEN | Multi-branch staff assignments and which procurement actions require second approver. |
| OQ-INV-004 | OPEN | Expiry, waste, stock adjustment and exception approvals/quarantine. |
| OQ-INV-005 | OPEN | Costing, supplier price updates, landed cost and valuation. |
| OQ-INV-006 | OPEN | Units, conversions, compatible dimensions, exact precision and rounding. |
| OQ-FIN-001..007 | OPEN | Currency/scale, tax, invoices, payable, matching, credits/refunds, settlement and cash. |
| OQ-ADM-001, OQ-AUD-001/002, OQ-DATA-001 | OPEN | Admin queues/workflows, audit access, retention, privacy, correction and legal hold. |

Repository review found no standalone Phase 3.2 decision document; only actual existing requirements, rules, workflows, OQs and DEC records were treated as authoritative. No classification has been changed and no unresolved policy is marked approved here.



## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.