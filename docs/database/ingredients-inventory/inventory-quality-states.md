# Inventory Quality States

> **Status: Proposed quantity-level state model.** Quality applies to a balance segment, not the whole lot.

Candidate values: PENDING_INSPECTION, AVAILABLE, QUARANTINED, REJECTED, EXPIRED, DAMAGED, DISPOSED. Use check-constrained text pending approval. Partial rejection affects only its quantity, e.g. 7 kg available and 2 kg quarantined under one lot. No separate blocked_quantity field is maintained; blocked states' on-hand already is blocked quantity.

| Transition | Physical delta | Proposed condition |
| --- | --- | --- |
| PENDING_INSPECTION → AVAILABLE | 0 | Authorized final inspection and valid unit/lot |
| PENDING_INSPECTION → QUARANTINED/REJECTED/DAMAGED | 0 | Discrepancy plus reason |
| AVAILABLE → QUARANTINED/EXPIRED/DAMAGED | 0 | Quality/expiry fact; affected reservations released atomically |
| QUARANTINED → AVAILABLE | 0 | Documented clearance permission |
| QUARANTINED/REJECTED/EXPIRED/DAMAGED → DISPOSED | Negative physical quantity | Approved disposal exactly once |

Reclassification uses equal and opposite entries, net physical zero. Disposal is the actual physical reduction. Only AVAILABLE is reservable and it must pass location, item, branch and expiry-at-use checks. Revalidate on reserve and consume; scheduled jobs are not the safety boundary. Quality tests and permissions remain open.

Trace: FR-INV-003/004/005; BR-INV-004/010; WF-009/014; OQ-INV-004, OQ-PROC-002.
