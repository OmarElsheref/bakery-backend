# Cash handovers schema

`CashHandover` groups a custody transfer from one agent/session to a receiving branch/register/authorized employee. Header fields: source and destination typed references, created/accepted actors and timestamps, status, currency totals, counted/declared amount, unique handover identity and reason. `CashHandoverItem` references each source collection or movement with amount/currency; item totals must equal header by currency. A handover may be offered, accepted, rejected, or disputed as candidates.

The source loses custody only under the agreed handoff rule; destination gains custody once accepted. If discrepancy is found, preserve both declared and counted amounts and create `CashDiscrepancy` with review workflow rather than changing item values. A partial handover references only transferred items and leaves the remaining collections in source custody. Atomic acceptance creates the appropriate movement(s) once.

Do not record a second customer collection when an agent delivers collected COD cash to the branch. Custody chain, deadline, dual signature, agent eligibility, partial transfer and loss attribution require OQ-FIN-005 and owner/legal decisions.
