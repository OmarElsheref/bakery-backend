# Open Decisions and Design Blockers

> All statuses below remain as recorded in `docs/business/open-questions.md`. No recommendation in this design closes an OQ.

| ID | Current status | Decision needed | Database/design impact / blocker |
|---|---|---|---|
| OQ-SALES-001 | OPEN | Maximum quantity per line/order/window | Quantity caps, abuse bounds and capacity; final numeric limits block executable checks |
| OQ-SALES-002 | OPEN | Cart retention, quote freshness/price lock, branch switch behavior | Active uniqueness, expiry/retention and quote promise; blocks final lifecycle/index policy |
| OQ-SALES-003 | OPEN | Order transitions, edits, cancel stages, return policy | Status machine, revision/cancellation records and concurrency; blocks final workflow schema |
| OQ-CAT-001 | OPEN | Per-unit/per-selection/per-line/per-order add-on basis | Option adjustment constraints/formula; blocks final price schema |
| OQ-CAT-002 | OPEN | Requiredness, min/max, compatibility and cardinality | Composite option checks/version constraints |
| OQ-CAT-003 | OPEN | 32-character example global/product-specific/illustrative | Customer text validation and snapshot bounds |
| OQ-ORG-002 | OPEN | Branch-specific price or business-wide price | Effective price scope, branch uniqueness and quote precedence |
| OQ-INV-001 | OPEN | Cart/checkout/payment/confirmation reservation point | Order transaction and temporary vs confirmed reservation |
| OQ-INV-002 | OPEN | Reservation expiry/release by path | Reservation/outbox recovery and timing fields |
| OQ-INV-003 | OPEN | Overselling strategy and negative stock authority | Locking, exception audit and no-negative invariant |
| OQ-INV-004 | OPEN | Perishable expiry, waste/adjustment approvals | Return quality disposition; no auto-restock policy |
| OQ-INV-005 | OPEN | Inventory costing method | Excludes profitability/COGS claims from Sales summary |
| OQ-INV-006 | OPEN | Compatible units and exact precision/conversion | Quantity/unit on allocation and production links |
| OQ-PROD-001 | OPEN | Ready-made/MTO/hybrid orderability | Avoid finished+ingredient double reservation |
| OQ-PROD-002 | OPEN | Recipe release, version pinning, rework/variance | RecipeVersion FK/effective point and snapshot |
| OQ-PROD-003 | OPEN | Production schedule semantics | Required completion instant/time-zone fields |
| OQ-PROD-004 | OPEN | Capacity rules and oversell handling | Atomic capacity reservations |
| OQ-FIN-001 | OPEN | Currency set, accounting currency, scale, rounding | Blocks every finalized monetary precision/currency check |
| OQ-FIN-002 | OPEN | Tax/invoice regime and calculation basis | Tax components, address requirements and legal documents |
| OQ-FIN-003 | OPEN | Payment provider | Finance refs and trusted event contract |
| OQ-FIN-004 | OPEN | Authorization/capture timing | Order confirmation and temporary reservation sequence |
| OQ-FIN-005 | OPEN | Cash collection/handoff/reconciliation | Do not infer cash from order status |
| OQ-FIN-006 | OPEN | Cancellation policy | Order cancellation eligibility and commercial adjustment |
| OQ-FIN-007 | OPEN | Refund eligibility/approval | Return/cancellation finance link; no Sales refund ledger |
| OQ-FUL-001 | OPEN | Delivery/pickup slot rules | Address/slot requirement and timezone |
| OQ-FUL-002 | OPEN | Delivery zones/fee rules | Fee component source and quote fingerprint |
| OQ-FUL-003 | OPEN | Delivery capacity/tracking | Partial fulfillment and readiness events |
| OQ-FUL-004 | OPEN | Branch/fulfillment changes after checkout | Reassignment request and revalidation |
| OQ-MKT-001 | OPEN | Coupon stacking/priority | Discount order and allocation |
| OQ-MKT-002/003/005 | OPEN | Loyalty earning/redemption/authority/tier/expiry | Intentionally no points schema or amount in Sales |
| OQ-MKT-004 | OPEN | Coupon eligibility/limits | Atomic claim, usage timing and compensation |
| OQ-CUSTOM-001..004 | OPEN | Custom quote expiry/deposit/cancel/revisions/attachments | Typed future accepted quote and retention refs |
| OQ-DATA-001 | OPEN | Customer/order retention and erasure | Snapshot scope, anonymization and deletion lifecycle |
| OQ-AUD-001/002 | OPEN | Audit immutability/retention/review/approvals | Access logging, actor and approval evidence |
| OQ-OPS-001/002 | OPEN | Runtime/platform and backup/recovery targets | Outbox retention, retries, restore and recovery evidence |

## Explicit implementation blockers

1. Finance must set supported currency, monetary scale/rounding and tax/invoice rules before numeric DDL or final totals can be approved.
2. Sales/Catalog must approve option rules, coupon stacking and price freshness before quote uniqueness/acceptance and line checks are final.
3. Sales/Inventory/Production/Finance must agree reservation timing and the cross-domain confirmation/recovery boundary before order confirmation is safe.
4. Business owners must approve order transitions, edit/cancel/return and partial fulfillment policies before final enums, quantities and authorization policy.
5. Owner/legal/privacy decisions must set address, customer text, order, quote, attachment, audit and idempotency retention.
6. PostgreSQL and Prisma versions/generation/deployment are unpinned. Partial indexes/check constraints and UUIDv7 support need version-specific implementation review.

These blockers do not prevent a proposed logical design or review. They do prevent this document from being treated as approved implementation schema. The follow-on [Phase 4.9 payment, fulfillment and cash design](../payments-fulfillment/README.md) documents proposed owner contracts, while Phase 4.8 remains limited to Sales. Its open decisions still require owner review.
