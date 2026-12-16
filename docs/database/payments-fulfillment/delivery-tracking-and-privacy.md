# Delivery tracking and privacy

This model does not collect continuous GPS or expose an agent's live location. Operational tracking can use milestone timestamps and coarse statuses (preparing, assigned, on route, attempted, completed) with actor/source and safe correlation. If a later product need justifies location, define purpose, granularity, consent/notice, access, retention and deletion before collecting any coordinates.

Customer names, phone, delivery address, notes, proof evidence and agent identifiers are personal or sensitive operational data. Keep the minimum accepted snapshot needed for fulfillment, restrict by branch/resource and job need, mask ordinary reporting, and never include these values in URLs, logs, generic event payloads or analytics. Provide secure references and explicit retention/legal-hold behavior; deleting a saved customer address must not rewrite a confirmed order's snapshot absent an approved privacy process.

Access combines Identity's dynamic permission with branch and object scope. Customer-facing tracking exposes only authorized order milestones. OQ-FUL-003, OQ-DATA-001 and OQ-AUD-001/002 remain open; no statutory retention period is asserted.
