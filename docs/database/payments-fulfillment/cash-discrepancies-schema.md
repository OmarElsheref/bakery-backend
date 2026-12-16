# Cash discrepancies schema

`CashDiscrepancy` records an immutable difference between expected and counted custody or a handover declaration: source reconciliation/handover, expected and observed amount/currency, signed variance, classification, discovered time, status, assigned reviewer, resolution type/reference, approver and timestamps. Do not encode assumed employee liability or payroll deduction.

Resolution options are proposals: recount, identify missing/duplicate movement, record approved adjustment, accept within an explicitly approved tolerance, or escalate. Every resolution must point to new evidence/movement and preserve original comparison. Sensitive explanations are restricted and not copied into general logs. Enforce one active resolution workflow per discrepancy and audit all status changes.

Materiality thresholds, approval authority, investigation steps, accounting/tax consequences, escalation and retention require Finance, Operations, Audit and Legal decisions. OQ-FIN-005 and OQ-AUD-001/002 remain open.
