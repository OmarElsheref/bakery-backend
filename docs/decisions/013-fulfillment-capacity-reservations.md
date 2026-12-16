# ADR 013: Fulfillment capacity reservations

- **Status:** Proposed for owner review
- **Date:** 2026-12-16
- **Scope:** Branch-local delivery/pickup promise slots and fulfillment capacity
- **Supersedes:** None; complements Phase 4.3 branch hours and Phase 4.7 production resources

## Context

Sales needs a feasible delivery or pickup promise, but branch calendars, production capacity, stock reservations and delivery capacity have different owners. Availability must not overbook under concurrent checkouts. OQ-FUL-001..004 and OQ-INV/OQ-PROD policies remain open.

## Proposed decision

1. Fulfillment owns service zones, accepted fee-rule reference, dated slots, capacity and slot reservations; Organization owns branches/hours and employees; Production owns ProductionScheduleSlot/ProductionResourceAllocation; Inventory owns StockReservation and movement.
2. Model a capacity dimension explicitly; do not presume all orders consume one identical unit.
3. Create a temporary slot hold with an atomic capacity check/update and idempotent operation key. Expiry releases the hold once. Confirm only after the required owner checks succeed.
4. Reschedule by reserving the replacement first. Preserve the original promise if the replacement fails; after acceptance, append history and release old local capacity.
5. Use typed owner commands, outbox/inbox and recovery across modules. Do not hold cross-domain locks or claim a distributed ACID transaction.
6. Preserve local branch timezone context and UTC instants; do not silently reassign branch or collect live GPS.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Treat a slot as descriptive text only | Does not reserve capacity or prevent overbooking. |
| One global “capacity” number | Mixes delivery throughput with production resources and stock. |
| Reserve through Sales tables | Makes Sales the owner of Fulfillment/Inventory/Production facts. |
| Release old slot before reserving new one | A failed reschedule loses a valid promise. |

## Consequences and gates

The design needs atomic reservation transitions, worker recovery, capacity units, timezone handling and cross-module coordination. Slot window/cutoff/holidays/DST, staffing/carrier model, partial fulfillment, branch/mode change, customer acceptance and tracking privacy require OQ-FUL-001..004, OQ-ORG-002..004, OQ-PROD-003, OQ-INV-001 and OQ-SALES-003.

## Related

- [Fulfillment capacity](../database/payments-fulfillment/fulfillment-capacity.md)
- [Fulfillment reservations](../database/payments-fulfillment/fulfillment-reservations.md)
- [Phase 4.7 Production scheduling](../database/recipes-production/production-scheduling-schema.md)
- [Phase 4.6 stock reservations](../database/ingredients-inventory/stock-reservations-schema.md)
- [ADR 009](009-cart-orders-pricing-architecture.md)
