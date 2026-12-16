# Open decisions and implementation blockers

**All IDs below remain OPEN — OWNER DECISION REQUIRED** in [the business register](../../business/open-questions.md). A recommendation in this folder does not close a question. Owners should update the source register and decision record before changing this trace.

## Finance blockers

| ID | Decision still needed | Design affected / blocker |
|---|---|---|
| OQ-FIN-001 | Transaction/accounting currency, currency scale and rounding. | Blocks monetary column precision, comparison, reports and FX handling. Do not treat EGP as approved. |
| OQ-FIN-002 | Taxes, invoice fields/numbering and retention. | Blocks tax/fee snapshots and invoice data; no invoice entity is proposed here. Seek accountant/legal input. |
| OQ-FIN-003 | Provider(s), methods, settlement currency, webhook/refund protocol. | Blocks account capabilities, signature rules, event identity and provider adapter details. No real provider is selected. |
| OQ-FIN-004 | When to authorize/capture/void and support for partial capture. | Blocks payable/collectible transitions, retry, deposits and order acceptance integration. |
| OQ-FIN-005 | Cash collection timing/actor, till and agent custody, handover and reconciliation. | Blocks cash modes, register/session cardinality, tolerances and daily process. |
| OQ-FIN-006 | Cancellation eligibility by order/production/dispatch stage. | Blocks expiry, void/refund linkage, late-success decision and reservation release. |
| OQ-FIN-007 | Refundable states/amounts/reasons/fees and who approves. | Blocks refund controls, partial limits, separation of duties and dispute/chargeback interaction. |

## Fulfillment blockers

| ID | Decision still needed | Design affected / blocker |
|---|---|---|
| OQ-FUL-001 | Slot windows, lead times, cutoffs, holidays, timezone/DST and reschedule. | Blocks calendar generation, promise validity, capacity and reservation expiry. |
| OQ-FUL-002 | Zone definition, overlap, fee basis, free threshold and snapshot. | Blocks serviceability and quote calculation. |
| OQ-FUL-003 | Staff vs carrier model and tracking milestones/privacy. | Blocks agent identity, assignment, proof, contact and tracking retention. |
| OQ-FUL-004 | Branch/mode changes after checkout. | Blocks reassignment, new quote, stock/production re-reservation and customer acceptance flow. |

## Related owner decisions

- **Sales:** OQ-SALES-003 controls order lifecycle, amendments and cancellation. OQ-SALES-001/002 affect quote quantities and freshness.
- **Inventory:** OQ-INV-001..006 govern stock reservation timing, units, lot/quality, costing and adjustments. Fulfillment reuses StockReservation and does not mutate stock.
- **Production:** OQ-PROD-001..004 govern schedule/resource capacity and execution. Fulfillment references ProductionResourceAllocation instead of duplicating it.
- **Custom Creations:** OQ-CUSTOM-001..004 govern accepted quote, revision, deposits and attachment lifecycle.
- **Organization/Identity:** OQ-ORG-002..004 govern branch scope, membership/assignment and authorization; employment does not grant RBAC.
- **Privacy/Audit/Operations:** OQ-DATA-001, OQ-AUD-001/002 and OQ-OPS-001/002 govern retention, legal hold, audit, backup/recovery, leases and operational targets.

## Design review findings

| Review area | Finding | Implementation status |
|---|---|---|
| Normalization and source of truth | Separate obligations, attempts, verified transactions, allocations, refunds, settlements, reconciliation, operational fulfillment and cash custody. Reuse Sales/Inventory/Production/Organization owners; omit duplicate assignment-history and financial summary tables. | Proposed logical design; cross-domain keys/contracts require review. |
| Referential integrity and branch/customer ownership | Typed owner references, branch consistency, customer ownership, employee membership plus dynamic RBAC, and restrictive deletion are specified. Avoid unchecked generic polymorphic IDs. | Exact cross-owner FK topology and branch policy remain open. |
| Money and currency | Exact NUMERIC, explicit currency, kind/direction, per-currency reporting and no implicit FX are documented. | Precision, rounding, accounting basis and tax block final physical schema. |
| Payment/attempt/webhook correctness | Obligation/attempt/verified event distinction, signed event validation, provider-account dedupe, amount/currency matching and out-of-order quarantine are specified. | Provider event/signature capabilities and capture policy remain open. |
| Idempotency and ambiguous outcomes | Shared key/outbox are reused; scoped provider/webhook/import/cash IDs and safe query-before-retry behavior are defined. | Retry horizon, leases, provider guarantees and recovery targets remain open. |
| Refund eligibility and concurrency | Original capture linkage, line allocation, approval/execution separation and locked remainder calculation are specified. | Eligibility, partial amounts, fee treatment, chargeback interaction and approvers remain open. |
| Settlement and reconciliation | Provider settlement is not a customer collection; source batches are unique and mismatches remain visible. | Fee/reserve/FX/accounting treatment and resolution authority remain open. |
| Zone/fee integrity | Branch-zone mapping, deterministic match, effective-dated fee and accepted Sales quote snapshot are specified. | Geographic selectors, overlap and threshold basis remain open. |
| Slot/capacity concurrency | Dimensioned capacity, atomic holds, expiry and reserve-new-before-release-old rescheduling are specified. | Calendar, capacity units, staffing, DST and cross-owner reservation policies remain open. |
| Assignment and fulfillment quantities | One active assignment, append-only reassignment and OrderItem quantity reconciliation are specified. | Partial fulfillment, carrier model and final transition table remain open. |
| Pickup/proof privacy | One-use keyed digest, limited attempts, restricted evidence references and no live GPS by default are specified. | Challenge policy, notices, retention and legal evidence rules remain open. |
| Cash custody and handover | Customer receipt is separate from custody movement; typed endpoints, immutable movement and counted-vs-expected reconciliation are specified. | Session cardinality, handover process, tolerance, discrepancy approval and liability remain open. |
| Security, separation of duties and audit | Dynamic RBAC, branch/resource scope, candidate granular action map, sensitive-action evidence and masking are documented. | Permission names/roles, dual control, thresholds and retention require approval. |
| Historical integrity and deletion | Posted finance/cash facts and fulfillment history use compensating records; parent deletion generally RESTRICT. | Immutability enforcement, legal hold and retention schedule require platform/owner approval. |

### Blocking decisions

Executable schema and business behavior are blocked by OQ-FIN-001..007, OQ-FUL-001..004 and affected OQ-SALES/OQ-INV/OQ-PROD/OQ-ORG/OQ-DATA/OQ-AUD/OQ-OPS listed above. These blockers do not prevent conceptual review but they do prevent treating this proposal as approved production schema.

## Safe provisional boundaries

May proceed for review: provider-neutral contracts, exact-money placeholders without fixed scale, append-only financial facts, scoped event dedupe, branch-local slot shape, explicit capacity dimension, one-time pickup challenge digest, custody-vs-collection distinction, and typed owner contracts. Must remain provisional: table precision, actual provider fields, final enum transitions, numeric thresholds, payment split/deposit rules, refund eligibility, tax, cutoff/duration, carrier/GPS, cash discrepancy thresholds, evidence retention and production/reservation coupling.

## Before implementation

1. Record owner answers and affected requirements in source documentation; preserve approved/proposed/TBD statuses.
2. Review ERDs, field dictionary, referential actions and cross-domain API/transaction owners.
3. Pin PostgreSQL/Prisma versions and test partial indexes, custom constraints, UUID generation and native types.
4. Define least-privilege roles, secret manager, webhook raw-body verification, privacy/retention and audit review.
5. Specify concurrency tests and safe recovery for capture/refund/settlement/cash/slot/assignment operations.
6. Only a later authorized implementation phase should add schema, migrations, runtime code or real providers.
