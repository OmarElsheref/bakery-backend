# Constraints and indexes

**Candidate PostgreSQL rules only.** Row-level CHECK/UNIQUE/FK rules differ from cross-row and cross-domain invariants, which need a transaction, lock, exclusion constraint or owner contract. Confirm physical SQL against selected PostgreSQL and Prisma versions before migrations.

## Unique and row-level validation

- Unique PaymentMethod code; BranchPaymentMethod branch+method effective version; Provider code; ProviderAccount provider+environment+external account.
- Payment obligation idempotency scope; PaymentAttempt payment+sequence; provider transaction ID unique within provider account; webhook event ID unique within account; settlement batch/item source identities unique within account/batch; reconciliation import/run identity unique.
- Positive financial amount, valid currency code, consistent currency per header/allocation, valid effective/time ranges, slot start < end, capacity/reservation units nonnegative/positive as appropriate, and valid status values.
- RefundItem sum equals Refund header; settlement item totals reconcile to statement totals per currency at commit. These are cross-row checks, not simple CHECK constraints.
- Unique FulfillmentItem per fulfillment/order item unless policy needs repeated lines; unique delivery attempt sequence; unique active DeliveryAssignment per fulfillment using a partial unique index; pickup challenge consumed once.
- Unique cash collection operation key, handover source item across completed transfers, and partial unique active CashSession per register only if operating policy permits one. Cash custody endpoints must be one explicit permitted source and destination kind.
- Validate branch ownership: zone/register belong to branch; assigned agent is eligible for branch; fulfillment, slot, zone and order branch agree; provider account matches PaymentAttempt and transaction. Use owner transactions or carefully selected composite FKs.

## Financial invariants across rows

Lock Payment/captured transaction before allocating: total allocations cannot exceed verified captured/collected amount. Lock original capture before refund: successful + in-flight refunds + chargeback/nonrefundable amount under the policy cannot exceed refundable remainder. Compare currency across typed references. Use exact numeric arithmetic, never float/double. A row CHECK cannot query sibling rows, so enforce in application transaction plus unique constraints and recovery audit.

## Capacity, fulfillment and cash invariants

Slot committed units + active unexpired holds ≤ limit per capacity dimension. Conditional update or row lock prevents simultaneous oversell; an exclusion constraint is insufficient for arbitrary unit sums. Fulfillment allocated quantities ≤ OrderItem quantity; handed-off quantities ≤ allocated. Pickup challenge consumption and attempt count update atomically.

Cash movement totals reconcile per custody endpoint and currency. Handover item allocation cannot be transferred twice. Session expected balance follows the documented opening + inflow − outflow formula. These require deterministic row locks/version checks and unique operation identities.

## Query-driven index candidates

| Query | Index candidate |
|---|---|
| Customer payment history / order payments | Payment(customer_id, created_at DESC), Payment(order_id, created_at DESC) |
| Pending or expiring attempts | PaymentAttempt(status, next_action_at), PaymentAttempt(expires_at) partial for nonterminal |
| Pending/failed webhook inbox | PaymentWebhookEvent(processing_status, received_at), partial pending; account+event unique |
| Pending refunds / provider transactions | Refund(status, requested_at), PaymentTransaction(provider_account_id, provider_transaction_id) unique |
| Unmatched settlement and reconciliation | PaymentSettlementItem(settlement_id, match_status), partial unmatched; reconciliation(status, period_start) |
| Zones and open slots by branch | BranchDeliveryZone(branch_id, active/effective), FulfillmentSlot(branch_id, mode, local_service_date, status, starts_at) |
| Expiring holds | FulfillmentSlotReservation(status, expires_at) partial active |
| Branch fulfillment queue / active assignment | Fulfillment(branch_id, status, promised_at), partial DeliveryAssignment(fulfillment_id) active unique |
| Cash handovers/open sessions/discrepancies | CashHandover(status, created_at), partial CashSession(register_id) active, CashDiscrepancy(status, discovered_at) partial open |
| Financial periods | PaymentTransaction(currency_code, occurred_at), PaymentSettlement(account_id, period_start), CashMovement(currency_code, occurred_at) |

Measure query plans/cardinality before adding indexes. Avoid indexing every flag, address or raw JSON. Reports must filter currency and use half-open time windows with explicit timezone.

## PostgreSQL-specific checks

Partial unique indexes, exclusion/range constraints, JSONB, native enums, UUIDv7 generation, deferred constraints, SELECT FOR UPDATE, advisory locks and serializable retries may require custom SQL migrations or application SQL. Prisma model-level unique/index definitions cannot express every partial/check/cross-row rule. Verify migration drift/introspection and UUIDv7 support (server uuidv7() requires PostgreSQL 18+) before implementation. No SQL has been added here.
