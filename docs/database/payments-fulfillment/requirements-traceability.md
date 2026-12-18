# Requirements traceability

Statuses below are copied from the current source registers and remain unchanged. This design does not approve proposed/TBD requirements.

## Functional and business requirements

| Source | Current status | Phase 4.9 design coverage |
|---|---|---|
| FR-FIN-001 | APPROVED | Support cash and online payment records; Payment obligation, immutable verified transactions, allocation and cash collection model. |
| FR-FIN-002 | PROPOSED | Keep payment attempts/transactions and state changes distinct from Order lifecycle. |
| FR-FIN-003 | PROPOSED | Server-side provider confirmation and idempotent callback handling. |
| FR-FIN-004 | PROPOSED | Controlled refunds, cash reconciliation and future invoice/expense/reporting capabilities; accounting requirements remain open. |
| FR-FIN-005 | PROPOSED | Never store raw card number, CVV or equivalent card credentials. |
| FR-FIN-006 | TBD | Provider, currency/accounting basis, tax/invoice, capture, refund and cash-handoff policy decisions; this design does not resolve them. |
| BR-FIN-001 | APPROVED | Confirmed obligation and collection facts remain linked and auditable. |
| BR-FIN-002 | PROPOSED | A trusted server-side confirmation, not a client redirect, verifies an online result. |
| BR-FIN-003 | PROPOSED | Provider callbacks are deduplicated and verified events retained for reconciliation. |
| BR-FIN-004 | PROPOSED | Raw PAN/CVV-equivalent credentials are not persisted. |
| BR-FIN-005 | PROPOSED | Cancellation explicitly coordinates order, stock, payment and communication. |
| BR-FIN-006 | PROPOSED | Refund references original transaction and uses scoped permission, idempotency and audit. |
| BR-FIN-007 | TBD | Provider, capture, cash confirmation, refund, tax and invoice rules remain open. |
| FR-FUL-001 | PROPOSED | Delivery and branch pickup modes. |
| FR-FUL-002 | PROPOSED | Zones/fees, available slots, tracking and branch preparation capacity after rules are approved. |
| FR-FUL-003 | TBD | Whether branch/mode may change after checkout and resulting stock/price/delivery/promise effects. |
| FR-SALES-001 | APPROVED | Sales Order remains commercial authority; Finance/Fulfillment reference it through typed contracts. |
| FR-SALES-002 | DESIGN_DERIVED | Configured product and option selection can be represented in the basket; Sales quote governs accepted terms. |
| FR-SALES-003 | PROPOSED | Persist cart items and provisional quote, revalidated at checkout. |
| FR-SALES-004 | PROPOSED | Validate product/options, branch availability, lead time and fulfillment choice before confirmation. |
| FR-SALES-005 | PROPOSED | Preserve order line prices and selected options against later catalog edits. |
| FR-SALES-006 | PROPOSED | Order and payment remain independent lifecycle concepts. |
| FR-SALES-007 | TBD | Cart/quantity, transitions, cancellation, returns, stock release and edits remain unresolved. |

## Workflows and cross-domain contracts

| Workflow / source | Design mapping |
|---|---|
| WF-005 cash payment order | CashCollection creates one Finance transaction; later custody is CashMovement/Handover, not a new payment. |
| WF-006 online payment order | Provider-neutral attempts, authenticated callbacks, immutable transaction and typed Sales result. |
| WF-007 refund after cancellation/return | Sales case requests Finance refund; approval/execution and original capture link are distinct. |
| WF-015 branch operations | Branch scope and working/special hours from Organization; no independent branch calendar authority. |
| WF-016 delivery and pickup | Slot, capacity, assignment, attempt and verification; mode-specific handoff. |
| WF-017 order cancellation/refund | Cancellation does not implicitly issue refund; eligibility and Finance action are separate. |
| NFR-CONC-001 / NFR-TX-001 | Conditional capacity/amount updates and local atomic histories/outbox. |
| NFR-IDEMP-001 | Shared Phase 4.8 IdempotencyKey plus scoped provider/event/import/collection keys. |
| NFR-SEC-001..005 | Secret references, signature verification, least privilege, minimization and no card credentials. |
| NFR-DATA-001..002 / NFR-LOG-001/002 | Retention is owner/legal decision; log only safe IDs/codes, never secrets/PII. |
| NFR-PERF-001/002 | Index only documented operational/report queries and measure actual plans. |
| FR-AN-001 | PROPOSED | Financial/fulfillment reports need permission-scoped source facts and explicit formulas; no report API is implemented. |
| FR-AN-002 | PROPOSED | Audit history covers sensitive financial actions and fulfillment overrides. |

## Open-question mapping

All questions below remain OPEN — OWNER DECISION REQUIRED in the source register.

| Open question | Affected design |
|---|---|
| OQ-FIN-001 | Currency/accounting currency, scale, rounding, multi-currency and all monetary types/reports. |
| OQ-FIN-002 | Tax/invoice snapshots and fee/tax reporting; no invoice model added. |
| OQ-FIN-003 | Provider/method/account capabilities, callback/refund protocol, settlement and secret setup. |
| OQ-FIN-004 | Authorization/capture timing, attempts, allocation eligibility and custom/deposit treatment. |
| OQ-FIN-005 | Cash-on-delivery/pickup, custody, sessions, handover and reconciliation policy. |
| OQ-FIN-006 | Cancellation stage, void/refund requests, expiry and late-success handling. |
| OQ-FIN-007 | Refund eligibility, partial limits, reasons, approval and dispute interaction. |
| OQ-FUL-001 | Slot calendars, lead/cutoff, holidays, DST, capacity, expiration and reschedule. |
| OQ-FUL-002 | Zone matching, fee basis, threshold, overlap and accepted fee snapshot. |
| OQ-FUL-003 | Staff/carrier model, capacity, milestone tracking, proof and privacy. |
| OQ-FUL-004 | Branch/mode changes, re-quote, re-reserve and assignment history. |
| OQ-SALES-003 | Order transition/cancellation and fulfillment quantity/cardinality. |
| OQ-INV-001..006 / OQ-PROD-001..004 | Owner contracts for stock reservation, production capacity and recovery. |
| OQ-ORG-002..004 / OQ-DATA-001 / OQ-AUD-001/002 / OQ-OPS-001/002 | Branch/employee scope, privacy, retention/audit, backups and operational recovery. |

## Implementation gate

The design is logical and reviewable but not implementation-ready. Owners must resolve blocked OQs, confirm cross-domain contracts, currency/tax, privacy/retention, PostgreSQL/Prisma versions, locking/transaction behavior and migration strategy before executable schema. Requirement status changes belong in source registers with owner approval.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.