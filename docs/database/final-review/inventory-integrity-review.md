# Inventory integrity review

## Source-of-truth model

Phase 4.6 proposes one InventoryItem identity for stocked Ingredient and optional ProductVariant, with units, warehouses, locations, lots, quality state, balances, movements, reservations, allocation rows, costs, transfers, adjustments, counts, waste and alerts. InventoryMovement/StockMovementEntry facts are the physical ledger. StockBalance is a projection at its declared item/location/lot/quality grain.

## Invariants proposed for review

- A normal accepted reservation must atomically claim eligible on-hand quantity. No checkout or production module edits StockBalance directly.
- Candidate normal policy is no negative eligible stock; any exception requires explicit owner decision and separate representation.
- Reserved quantity cannot exceed eligible on-hand for a balance grain. Expired, quarantined, blocked or otherwise unavailable quantity is not sellable.
- Receive, consume, return, transfer dispatch/receipt, adjustment, count and waste are separate typed movements and use idempotent operation references.
- Transfer-in-transit is tracked separately and is not counted simultaneously at origin and destination.
- Lot provenance and expiry support FEFO physical allocation; FEFO does not decide financial inventory costing.
- Quantity has an explicit UOM. Conversions are dimension-compatible, versioned or snapshotted, and never convert mass to volume without an approved item-specific rule.
- Corrections to posted movement use compensating entries; posted history is not edited or cascaded away.
- Reconcile balance projection against the movement ledger and investigate differences before rebuilding or adjusting.

## Unresolved decisions

OQ-INV-001..006 govern reservation expiration/negative stock, units and scale, location and quality policy, count/adjustment approval, valuation method, supplier conversions, and lot/cost history. OQ-PROD-001..004 affect consumption/output and capacity. Costing, packaging behavior, spoilage recognition and accounting treatment require Finance/accounting review.

The [Inventory source design](../ingredients-inventory/README.md) supplies detailed entity definitions and examples; these are design scenarios, not executed persistence tests.
