# Expiration Management

> **Status: Proposed use-time checks; date/disposition policy remains unresolved.**

InventoryLot stores expires_on as calendar date, not an invented timestamp. Candidate interpretation: usable through the stated date in branch local timezone. Owner/quality counsel must approve boundary; do not convert to UTC midnight and expire early.

At reservation and consumption evaluate expiry at expected use/fulfilment date, quality state, inspection hold and remaining shelf life. Allocation itself excludes expired lots, even if an expiry job has not run. Background detection may open alerts but is not the prevention boundary.

Missing expiry is allowed only where item policy permits or an authorized exception is recorded. If expiry tracking is required, receipt cannot become AVAILABLE without date; pending/quarantine policy is open under OQ-INV-004 and OQ-PROC-002. Partial quantity can be restricted by quality segment. Existing reservations affected by expiry must be conditionally released/reallocated under lock before use.

Near-expiry warning days are configurable, not hardcoded. Quarantine and waste are separate. Trace: FR-INV-004/005; BR-INV-004/010; WF-014; OQ-INV-004, OQ-PROC-002.
