# Requirements Traceability

> Status words below reproduce the source registers and are not changed by Phase 4.8. `APPROVED` is source-approved; `DESIGN_DERIVED` is inferred from screen/requirements; `PROPOSED` remains reviewable; `TBD` is unresolved.

| Source requirement | Source status | Phase 4.8 design treatment |
|---|---|---|
| FR-SALES-001 authenticated cart/checkout/order access | APPROVED | Customer-owned FKs and per-request owner checks; no guest cart |
| FR-SALES-002 configured product to cart | DESIGN_DERIVED | CartItem and normalized CartItemOption reference Catalog version |
| FR-SALES-003 persisted cart/branch/quote | PROPOSED | Cart lifecycle, row version and immutable PriceQuote |
| FR-SALES-004 validation before confirmation | PROPOSED | Server revalidates Catalog, branch, resources, coupon and fulfillment |
| FR-SALES-005 historical price/options | PROPOSED | Immutable order line/options/address/components; no Catalog recalculation |
| FR-SALES-006 independent order/payment state | PROPOSED | Separate state owners and no payment enum on Sales order |
| FR-SALES-007 expiry, quantity, lifecycle, cancellation, returns and edits | TBD | Bounded transition/child workflows; policy values remain open |
| FR-CAT-004 dynamic size/filling/add-ons/inscription | DESIGN_DERIVED | Versioned option join rows; customer text restricted |
| FR-CAT-005 displayed option-sensitive price/backend authority | DESIGN_DERIVED | Exact server quote sequence; client total ignored |
| FR-CAT-006 media/publication | PROPOSED | Typed Catalog/media reference only; no Catalog entities duplicated |
| FR-CAT-007 branch availability/possible price differences | PROPOSED | Explicit branch context; no branch price override assumed |
| FR-CAT-008 selection constraints, compatibility, price basis/history | TBD | Validate against configuration version; exact choices unresolved |
| FR-CAT-009 reference 32-char inscription | DESIGN_DERIVED | Example only; no global length policy |
| BR-SALES-001 authenticated checkout | APPROVED | Cart/quote/session/order ownership requires authenticated customer |
| BR-SALES-002 server revalidation | PROPOSED | Checkout validation and resource owner contracts |
| BR-SALES-003 order/payment independence | PROPOSED | Commercial status separate from Finance payment status |
| BR-SALES-004 historical order price/options | PROPOSED | Immutable snapshots and append-only revisions |
| BR-SALES-005 idempotency | PROPOSED | Durable unique scoped key, request fingerprint and replay rules |
| BR-PRC-001 backend pricing authority | PROPOSED | Sales computes; ignore client values |
| BR-PRC-002/003 option membership and cardinality | PROPOSED | Version-bound validation and selection constraints |
| BR-PRC-004 versioned adjustment calculation | PROPOSED | Quote stores input versions/basis/algorithm |
| BR-PRC-005 historical product/price components | PROPOSED | OrderItem and component snapshots |
| BR-PRC-006 exact money/currency/rounding | PROPOSED | `numeric` proposal; exact scale/mode blocked by Finance |
| BR-PRC-007 option pricing basis | TBD | Candidate formulas documented without approval |
| BR-PRC-008 cake sample amounts/32-char text | DESIGN_DERIVED | Explicitly illustrative fixture only |
| BR-PRC-009 branch price override precedence | PROPOSED | No override until OQ-ORG-002 resolves |
| FR-INV-005 / BR-INV-005/006 reservation/release/overselling | PROPOSED | Sales uses typed Inventory reservation command; no stock ledger duplicate |
| FR-PROD-001..004 / BR-PROD-001..005 | PROPOSED | OrderProductionRequirement links recipe/config/capacity; Production executes |
| FR-PROD-005 / BR-PROD-006 | TBD | Recipe effective/version, rework/yield and production policy remain unresolved |
| FR-FIN-001 / BR-FIN-001 cash and online support | APPROVED | Keep payment method boundary for future Finance; no payment tables |
| FR-FIN-002 | PROPOSED | Finance owns payment attempts/transactions and state history |
| FR-FIN-003 | PROPOSED | Finance verifies provider server-to-server confirmation and idempotent callbacks |
| FR-FIN-004 | PROPOSED | Finance owns refund/cash reconciliation/invoice and expense facts |
| FR-FIN-005 | PROPOSED | No raw PAN/CVV or equivalent credential is stored |
| FR-FIN-006 | TBD | Provider, currency/accounting, tax/invoice, capture, refunds and cash policy remain unresolved |
| BR-FIN-002..006 | PROPOSED | Trusted provider confirmation, deduped callbacks, no card secrets, explicit cancellation/refund facts |
| BR-FIN-007 | TBD | Provider/capture/cash/refund/tax/invoice rules remain open |
| FR-FUL-001/002 | PROPOSED | Snapshot accepted delivery/pickup facts; fulfillment owns slots/fees |
| FR-FUL-003 | TBD | Branch/fulfillment changes after checkout remain explicit requests |
| NFR-DATA-001/002 | PROPOSED | Typed FKs, invariants and immutable history |
| NFR-CONC-001 / NFR-TX-001 | PROPOSED | Atomic claims, bounded locks, outbox/saga recovery |
| NFR-IDEMP-001 | PROPOSED | Unique operation keys and consumer deduplication |
| NFR-SEC-001/003/004 | PROPOSED | Default deny, ownership/branch scope and privacy minimization |
| NFR-LOG-002 | PROPOSED | Separate operational status from security audit |

## Cross-domain requirements

Inventory: FR-INV-001 is APPROVED; FR-INV-002..007 are PROPOSED; FR-INV-008 is TBD. Production: FR-PROD-001..004/BR-PROD-001..005 PROPOSED; FR-PROD-005 and BR-PROD-006 TBD. Finance: FR-FIN-001/BR-FIN-001 APPROVED; other listed payment/tax/refund decisions remain source PROPOSED or TBD. Fulfillment: FR-FUL-001/002 PROPOSED, FR-FUL-003 TBD. Sales does not promote these into approved policy.

## Open-question mapping

| Questions | Design area |
|---|---|
| OQ-SALES-001..003 | Cart/order quantity, quote freshness/retention, state/change/cancellation workflow |
| OQ-CAT-001..003 | Add-on basis, option cardinality, customer inscription constraints |
| OQ-ORG-002 | Branch price precedence |
| OQ-INV-001..006 | Reservation timing/expiry, overselling, quality, cost, units/conversion |
| OQ-PROD-001..004 | Ready-made/MTO, recipe version, schedule and capacity |
| OQ-FIN-001..007 | Currency, tax/invoice, provider, capture, cash, cancellation and refund |
| OQ-FUL-001..004 | Scheduling, zones/fees, capacity/tracking, branch change |
| OQ-MKT-001..005 | Coupon stacking/eligibility/limits, loyalty rules |
| OQ-CUSTOM-001..004 | Custom quote/deposit/revision/attachment retention |
| OQ-DATA-001, OQ-AUD-001/002 | Data retention/privacy and audit immutability/review |

The [source registers](../../business/functional-requirements.md), [business rules](../../business/business-rules.md), [nonfunctional requirements](../../business/non-functional-requirements.md) and [open questions](../../business/open-questions.md) remain authoritative.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.