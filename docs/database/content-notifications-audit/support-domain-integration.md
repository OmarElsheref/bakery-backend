# Support domain integration

Support is an intake and communication domain. It may request an authorized operation and follow its status but cannot directly mutate Identity permissions, Sales orders, Finance payments/refunds, Inventory stock, Production jobs, Fulfillment promises, or Marketing points/coupons.

Examples of owner calls:

- Order cancellation or revision → Sales command, then Finance/Inventory/Fulfillment owner workflows as Sales coordinates.
- Refund inquiry → Finance-authorized request; Support cannot create PaymentTransaction or Refund.
- Custom cake clarification → Custom Creations request/message/version. Quote creation/acceptance remains its owner.
- Product or stock complaint → Catalog/Inventory query/incident, not a Support stock edit.
- Account/security issue → Identity workflow and restricted security audit.

Use typed resource IDs, authenticated actor, idempotency key, correlation ID, and least-privilege command. Persist support message/status and an outbox intent atomically where a follow-up event is needed; downstream effect is recoverable, not a distributed ACID transaction. Reveal only minimal status to the customer. A ticket is not proof of permission or financial disposition.

**Trace:** FR-ENG-003 PROPOSED; BR-CUS-001, BR-ORG-003, BR-AUD-001 PROPOSED; OQ-ADM-001, OQ-FIN-006/007, OQ-DATA-001 OPEN.
