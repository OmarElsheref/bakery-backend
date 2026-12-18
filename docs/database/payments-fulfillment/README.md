# Payments, Refunds, Fulfillment, and Cash Management — Phase 4.9

> **Status: Proposed database design for review.** This phase is documentation only. It creates no payment or delivery API, provider integration, executable Prisma schema, migration, seed, or application behavior.

## Scope and assessment

Phase 4.9 designs payment methods/providers, payment obligations and attempts, immutable financial transactions, verified webhook processing, allocations/refunds/disputes/settlement/reconciliation, delivery zones and fees, dated slot/capacity reservation, fulfillment and assignments, delivery/pickup verification, and cash custody. It extends Phase 4.8 Sales without changing the authority of Orders for commercial facts, Inventory for stock, Production for recipe/capacity, Customer/Identity for customer and access, Organization for branches and employees, or Marketing for promotions.

The project is a NestJS/TypeScript modular-monolith foundation. PostgreSQL and Prisma remain proposed future targets; `prisma/migrations/` contains only a placeholder, with no database connection or executable schema. The existing requirements approve support for cash and online payment, but provider, currency, tax, capture, refund, delivery, and cash policies remain open.

## Proposed entity count

The candidate section says 42 entities, while its three lists contain **43** names. This design evaluates all 43 and proposes **42 entities** by consolidating `DeliveryAssignmentHistory` into append-only `DeliveryAssignment` rows. An assignment record keeps prior/new agent and reason; fulfillment state transitions remain in `FulfillmentStatusHistory`. No candidate is silently overlooked. The full owner/field/key/action/lifecycle matrix is in [entity dictionary](entity-dictionary.md).

## Reading order

1. [Domain overview](domain-overview.md), [payment boundaries](payment-domain-boundaries.md), [provider abstraction](provider-abstraction.md), [payments](payments-schema.md), [transactions](payment-transactions-schema.md).
2. [Online workflow](online-payment-workflow.md), [webhooks](payment-webhooks-schema.md), [security](webhook-security.md), [idempotency](payment-idempotency.md), [refunds](refunds-schema.md), [settlements](provider-settlements-schema.md), [reconciliation](payment-reconciliation-schema.md).
3. [Fulfillment architecture](fulfillment-domain-architecture.md), [zones](delivery-zones-schema.md), [fees](delivery-fee-rules.md), [slots](fulfillment-slots-schema.md), [capacity](fulfillment-capacity.md), [reservations](fulfillment-reservations.md), [assignments](delivery-assignments-schema.md), [verification](pickup-verification.md).
4. [Cash architecture](cash-management-architecture.md), [registers/sessions](cash-registers-schema.md), [collections](cash-collections-schema.md), [movements](cash-movements-schema.md), [handovers](cash-handovers-schema.md), [reconciliation](cash-reconciliation-schema.md).
5. [ERDs](payments-fulfillment-erd.md), [entity dictionary](entity-dictionary.md), [constraints](constraints-and-indexes.md), [transactions](transaction-boundaries.md), [Prisma illustrations](proposed-prisma-models.md), [60 examples](business-examples.md), [traceability](requirements-traceability.md), [open decisions](open-decisions.md).

## Policies and implementation gates

OQ-FIN-001..007, OQ-FUL-001..004 and related Sales/Inventory/Production/Custom/Organization/Privacy/Audit/Ops questions remain open. The examples use explicitly fictional values. No provider is selected; Paymob, Fawry, and Kashier are only possible examples, not approved integrations. No PCI compliance claim is made. See [open decisions](open-decisions.md) for blockers and [ADR 010–013](../../decisions/010-provider-independent-payments.md) through [ADR 013](../../decisions/013-fulfillment-capacity-reservations.md).

### Phase 4.10 forward reference

Gift cards are conditional future stored value, separate from provider payments, loyalty points, coupons, and cash custody. If Finance/Legal approve them, Marketing/Loyalty owns the card operational ledger and redemption reservations, while Finance owns verified funding payment, tender allocation, refund authority, and any accounting treatment through typed idempotent contracts. No card activates from a redirect, and no card-funded refund rule is assumed. OQ-FIN-001/002/003/004/006/007 and OQ-MKT-002/005 remain open. See [Phase 4.10 gift-card integration](../marketing-loyalty/gift-card-payment-integration.md) and [ADR 017](../../decisions/017-gift-card-stored-value-boundary.md).

### Phase 4.11 forward reference

Finance remains the sole owner of verified custom-order deposits, PaymentTransaction, PaymentAllocation, Refund, and callback facts. Custom Creations/Support reference Finance outcomes and request authorized operations; they do not create balances, captures, or refunds. The proposed custom conversion begins with a pending/unconfirmed Sales Order, and only approved verified allocations plus owner checks can permit confirmation/production. Provider event idempotency and reconciliation reuse Phase 4.9 boundaries. OQ-CUSTOM-001..004 and OQ-FIN-001..007 remain open. See [Phase 4.11 deposit integration](../content-notifications-audit/deposit-and-order-integration.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.