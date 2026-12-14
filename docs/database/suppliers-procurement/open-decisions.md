# Open Decisions and Procurement Design Blockers

> **OPEN means owner decision required.** All sample values and recommended workflows below are provisional.

| Question | Status | Design consequence / bounded proposal |
| --- | --- | --- |
| OQ-PROC-001: who creates/approves/amends/closes POs; supplier onboarding and pricing authority | OPEN | Select requester/approver permissions, threshold currency/basis, second approver, self-approval, price approval, supplier suspension and existing PO treatment. Proposed dynamic versioned policies and separate requester where policy requires. |
| OQ-PROC-002: partial, substituted and discrepant receipts | OPEN | Decide strict PO-only vs direct receipt exception, tolerance bands, excess/short handling, substitution approval, damaged/rejected/expired disposition, replacement vs credit. Proposed immutable expected/actual discrepancy and no unapproved stock posting. |
| OQ-ORG-003: employee branch scope and second approval | OPEN | Decide multi-branch assignments and roles permitted to create/receive/approve at a branch. Proposed use Phase 4.2 RBAC plus Phase 4.3 assignment; neither job title nor client branch ID grants authority. |
| OQ-INV-004: expiry/waste/adjustment approvals | OPEN | Determine quarantine, expired/damaged disposition, approval and audit; Procurement only records evidence and accepted quantity. |
| OQ-INV-005: inventory costing | OPEN | Choose costing method, supplier-price effect, landed cost freight/tax, returns and valuation correction; Procurement does not calculate stock cost. |
| OQ-INV-006: units/conversions | OPEN | Define Ingredient base unit, compatible UOM, conversion precision/rounding, package quantities and historical conversion. Blocks exact comparison/posting. |
| Currency and monetary arithmetic (OQ-FIN-001/002) | OPEN | Choose supported ISO currency set, precision/scale, rounding and currency of approval thresholds, prices, discounts, tax and line totals. EGP is not confirmed. |
| Tax, invoices and matching (OQ-FIN-003..006) | OPEN | Finance defines invoice, tax, three-way match and payable fields. Procurement preserves terms/receipt evidence only. |
| Supplier refunds/credits and return settlement (OQ-FIN-007) | OPEN | Finance owns credit note/refund/offset; dispatching goods back is not settlement. Define contract for finance reference/status. |
| Supplier legal identifiers | OPEN | Decide which jurisdictions and document requirements are needed; no legal registration obligation or global uniqueness is inferred. |
| Supplier contact and address retention | OPEN | Set permitted access, correction/anonymization and retention periods; none invented. |
| Preferred supplier scope | DESIGN BLOCKER before implementation | Current `is_preferred_for_business` is a provisional global choice. Decide if preferred sourcing is branch/ingredient/package-specific; if so use a branch-scoped relation. |
| Quantity-tier supplier prices | PROPOSED to defer | Initial SupplierPriceHistory has one price per item/currency/effective period. Add a tier key/ranges only after procurement requirement and overlap semantics are approved. |
| Approval policy precedence | PROPOSED | Current recommendation: one exact-branch policy fully overrides one business fallback; decide whether branch and global rules replace or combine. Ambiguity must block submission. |
| Approval total basis and thresholds | OPEN | Select gross/net/tax/freight basis, currency handling, threshold boundaries, required authority and distinct actors. Illustrative numbers do not decide this. |
| Existing committed PO on supplier suspension | OPEN | Proposed: no silent cancellation or receipt erasure; decide whether previously committed orders can continue, pause or need review. |
| Amendment semantics | OPEN / design proposal | Current revisions are complete snapshots; define how outstanding quantity moves from prior committed revision, how rejected goods count and when reduction/cancellation needs explicit approval. |
| Partial receiving completion and pending inspection | OPEN | Decide whether accepted lines post before all receipt lines are inspected; conservative proposal waits until all receipt lines in one receipt have final dispositions. |
| Receipt direct without PO | OPEN | Initial model requires committed PO revision. If an exception is approved, add a separate auditable path with reason/permission and a future Ingredient/UOM source. |
| Inspection policy and lot tracking | OPEN | Define sampling, reinspection, mandatory lots/perishables, quality criteria, expiry and quarantine ownership in Phase 4.6. |
| Return availability/reservation | OPEN | Inventory decides whether/how to reserve accepted stock for supplier return and movement timing; concurrent returns require Inventory locks. |
| Supplier performance denominator | OPEN reporting design | KPI formulas are explicit candidates; approve due-date cutoff, weighting, partial receipt, cancelled orders and reporting zone before external reporting. |
| Phase 4.6 entity names/keys | PROPOSED TARGETS; final executable schema pending | Phase 4.6 now specifies Ingredient, UnitOfMeasure, StockLocation, InventoryLot, StockBalance and StockMovement. Resolve exact composite FK columns/actions and migration ordering against approved schemas. |
| PostgreSQL/Prisma version and UUID strategy | OPEN technical gate | Pin supported versions and deployment minimum; verify Prisma partial indexes, UUIDv7, native decimal/time, exclusion constraints and migration strategy. |
| Phase 3.2 decisions | Missing repository source | No standalone decision document is present in `docs/decisions`; rely on actual checked registers until the source is documented. |

## Readiness blockers and next action

The conceptual model is reviewable; executable schema is blocked by approval authority/thresholds, receipt exception and tolerance policy, UOM/base conversions, inventory posting/lot/quarantine design, costing/landed cost, currency/tax/finance matching, return reservations, privacy/audit retention and unpinned DB/ORM versions. Phase 4.6 now documents the candidate target entities; final composite FK columns/actions and migration order must be reviewed against both approved schemas. Proceed with owner review and policy resolution against the completed Phase 4.6 design. After required approvals and Phase 4.7 recipe/production design, plan later implementation gates; do not infer approval from these documents.

