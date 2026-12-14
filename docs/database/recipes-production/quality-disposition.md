# Quality Disposition

Inspection result and Inventory disposition are distinct facts. Candidate outcomes: `PENDING_INSPECTION`, `PASSED`, `FAILED`, `ON_HOLD`, `REWORK_REQUIRED`, `REJECTED`. Only authorized quality release of an identified accepted quantity may request Inventory reclassification from PENDING_INSPECTION/QUARANTINED to AVAILABLE. Production batch state alone never grants sale eligibility.

| Inspection outcome | Candidate Inventory effect |
| --- | --- |
| Pending | Remain PENDING_INSPECTION |
| Passed for a portion | Reclassify only approved quantity to AVAILABLE after Inventory validation |
| On hold / reinspection | Keep that portion QUARANTINED or PENDING_INSPECTION |
| Failed/rejected | Keep REJECTED/QUARANTINED; approved disposal uses InventoryWasteRecord |
| Rework required | Hold original output; authorized rework creates linked batch and fresh inspection |

Partial accepted quantities reconcile to produced output. Reinspection appends a new ProductionQualityCheck. An Inventory operation/movement reclassification is linked by unique typed FK; zero physical delta for quality-only changes. Separate quality actor from batch producer/approver where policy requires. Do not infer shelf life or regulatory pass conditions. Exact state mapping, roles and thresholds remain open under OQ-PROD-002 and OQ-INV-004.
