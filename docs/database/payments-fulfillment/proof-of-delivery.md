# Proof of delivery

`ProofOfDelivery` is a restricted evidence association linked to a successful DeliveryAttempt/Fulfillment: proof kind, required `file_id` FK to centralized File metadata, optional exact `file_version_id`, collected and verified timestamps, collector/verifier identity, recipient acknowledgement type, and retention class. FileVersion owns the digest and opaque storage reference. Avoid storing signature images or photographs directly in database rows; private scoped access and expiry are required. A hash is integrity evidence, not proof that the underlying claim is true.

Evidence must be minimized to what the approved delivery workflow needs. Do not capture government IDs, payment details, biometric data or home interiors by default. Preserve a safe audit record for manual overrides and corrections. Delivery completion can be recorded only by authorized server-side actors/system events, not by a customer redirect.

Allowed evidence type, consent/notices, retention, disclosure, access and dispute/legal-hold policy require OQ-DATA-001, OQ-AUD-001/002 and OQ-FUL-003 plus legal review. No compliance claim is made.
