# Consolidated constraints registry

Constraints below consolidate source proposals. They are not executed. Arbitrary cross-table policy is not claimed to be enforceable by a simple CHECK constraint.

| Domain/fact | Database candidates | Transaction/application/external invariant | Current gate |
|---|---|---|---|
| Identity | PKs, canonical identifier uniqueness, scoped role/permission uniqueness, unique active token digests | Canonicalization, verification, recovery abuse, effective branch authorization | OQ-ID-001..009, OQ-ORG-003/004 |
| Organization | Unique business codes; date/time ranges; one active primary branch assignment where permitted | No overlapping hours, valid manager hierarchy, actor scope | OQ-ORG-001..004, OQ-ADM-001 |
| Catalog | Unique code/slug; active join uniqueness; option cardinality and compatible configuration checks | Exactly one primary category/media as designed; prevent option-rule cycles | OQ-CAT-001..003 |
| Procurement | Unique supplier/item and PO revision numbers; nonnegative amounts and quantities; valid date intervals | Approval thresholds, committed-revision receipt, accepted quantity/tolerance | OQ-PROC-001/002, OQ-FIN-001/002, OQ-INV-004..006 |
| Inventory | Unique lot/location/item grain; nonnegative quantity; reserved <= eligible on-hand; positive conversion factor | Balance reconciles to immutable movements; no double receipt/consume/transfer; UOM compatibility | OQ-INV-001..006, OQ-PROD-001..004 |
| Production | Unique version/sequence; positive required quantity; duration and effective range checks | Released recipe immutable; step graph acyclic; actual movement idempotent | OQ-PROD-001..004 |
| Sales | Unique reference/revision/line numbers; amount/currency pair; positive quantities; valid status values | Server recomputation, total-to-component reconciliation, one conversion, idempotent operation | OQ-SALES-001..003 and Catalog/Inventory/Finance OQs |
| Finance | Unique provider event/operation; positive exact amount; allocation/refund bounded by verified source | Signature/amount/currency verification, capture/refund concurrency, settlement match | OQ-FIN-001..007 |
| Fulfillment | Unique slot/reservation/assignment operation; valid capacity and date ranges | Atomic capacity reservation, proof references completed attempt, no cross-branch reassignment | OQ-FUL-001..004 |
| Marketing | Unique promotion/version/code/operation; bounds for percentage/caps/usage | Atomic coupon reservation/redemption, stacking evaluation deterministic, loyalty balance reconciled | OQ-MKT-001..005, OQ-SALES-002/003 |
| Custom/engagement | Unique request/version, quotation/version, exact acceptance operation, favorite customer/product; rating range | Version-parent agreement, owner authorization, acceptance hash, review eligibility and publication checks | OQ-CUSTOM-001..004, OQ-ENG-001 |
| Notifications/support | Unique logical recipient/channel and delivery attempt; callback provider event unique; ticket/status sequence | Consent recheck at send, no state regression, note visibility and branch scope | OQ-ENG-002, OQ-ID-005/007, OQ-AUD-002 |
| Files/audit | Unique file version/generation; positive size/digest; audit event ID and bounded payload | Serve only clean exact version; audit append-only role; holds and authorized access | OQ-CUSTOM-004, OQ-DATA-001, OQ-AUD-001/002 |
| Outbox/settings/privacy | Unique event/sequence, consumer/event, attempt; setting key/scope/version uniqueness | Same-transaction outbox, idempotent consumer effect, no overlapping effective setting versions, verified privacy request | OQ-OPS-001/002, OQ-ADM-001, OQ-DATA-001 |

## Enforcement classes

- **Database:** PK/FK, exact unique keys, partial uniqueness when supported, value/range checks, immutable table privileges where accepted.
- **Transaction:** composite parent consistency, totals, transition graph, serialized publication, capacity/stock claims, allocation totals and multi-row lifecycle updates.
- **Application:** authorization, normalized identity input, bounded typed JSON, consent policy, domain-state validation and safe error mapping.
- **External:** provider signatures, storage scanner outcomes, payment network effects, backups and object deletion. External outcomes require reconciliation.

Cross-row totals or same-parent pointers need composite constraints or a reviewed transaction strategy; do not label them as a simple row CHECK.
