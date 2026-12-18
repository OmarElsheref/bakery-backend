# Notification types and purpose registry

NotificationType is evaluated but not proposed as a configurable table. Use a versioned-in-code, reviewed registry of stable event type and purpose codes so an administrator cannot create executable handlers, change security semantics, or reclassify marketing as transactional by editing data.

Purpose classes: SECURITY, TRANSACTIONAL, MARKETING, INTERNAL_OPERATIONAL. Candidate events include registration/verification/recovery; order/payment/refund/fulfillment; quotation/custom creation; loyalty/promotion; support; inventory alert; administrative approval. Each code declares allowed channels, audience owner, permitted template variables, consent requirement, and retention class in a reviewed contract.

The registry is not proof that a notification was sent or consented. The actual selected type/purpose/channel is snapshotted on Notification/Delivery; optional marketing messages re-check Identity/Engagement consent at delivery. Channel/purpose authorization remains open under OQ-ENG-002. A new event handler requires code review, owner contract, and privacy review, not arbitrary database configuration.

**Trace:** FR-ENG-002 DESIGN_DERIVED, FR-ENG-003 PROPOSED, FR-MKT-001 DESIGN_DERIVED; OQ-ENG-002, OQ-DATA-001 OPEN.
