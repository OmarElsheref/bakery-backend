# Waste and Spoilage

> **Status: Proposed report-and-disposal workflow.** Reporting waste and physically disposing stock are distinct events.

InventoryWasteRecord → inventory_waste_records: id uuid PK; waste number; branch/location; InventoryItem; nullable lot; reported base quantity; reason EXPIRED/SPOILED/DAMAGED/PRODUCTION_WASTE/QUALITY_FAILURE/STORAGE_FAILURE/TRANSFER_DAMAGE/OTHER; status REPORTED/PENDING_APPROVAL/APPROVED/REJECTED/DISPOSED/CANCELLED; evidence ref; report actor/time; approver/time; disposal time; optional typed production batch FK; nullable unique inventory_operation_id FK InventoryOperation; optional unique movement FK; idempotency key; optional cost snapshot.

A report does not change stock. If goods are unusable while awaiting disposal, reclassify to QUARANTINED/DAMAGED using zero-net movement; do not deduct yet. Approved disposal posts one WASTE/EXPIRATION movement, physical quantity −q, quality state DISPOSED, linked cost snapshot. Cannot exceed remaining lot/state stock after reservation release. Unique movement and idempotency prevent double deduction.

Production process loss belongs to future Production actual consumption/yield facts. If already posted as actual production input, do not deduct the same quantity as waste. Whether scrap is consumption or separate disposal is OQ-PROD-002.

RESTRICT history/source FKs. Index branch/status/date, lot/disposal, reason/date. Report, approve and dispose permissions are separate. Trace: FR-INV-003/004; BR-INV-010; WF-014; OQ-INV-004/005, OQ-AUD-001/002, OQ-PROD-002.
