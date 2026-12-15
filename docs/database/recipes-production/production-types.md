# Production Types

| Type | Purpose/source | Reservation and output |
| --- | --- | --- |
| MAKE_TO_STOCK | Branch replenishment from a plan or authorized request; no customer source | Capacity/material rules apply; output is posted to stock after quality disposition |
| MAKE_TO_ORDER | Confirmed Sales line; proposed owner model in [Phase 4.8](../cart-orders-pricing/order-items-schema.md) | Accepted config snapshot; timing/ingredient/capacity reservation per OQ-PROD-001; no phantom stock |
| CUSTOM_PRODUCTION | Accepted custom quotation revision, optionally tied to Sales order line | Typed future Custom Creations reference; special instructions/config snapshot |
| SEMI_FINISHED | Internal intermediate such as ganache or dough | Current Phase 4.6 requires a stockable ProductVariant InventoryItem |
| REWORK | Authorized transformation of prior batch output | ProductionReworkRecord links original output and a new batch; new genealogy/cost |

Type is production purpose, not Product title or lifecycle state. ProductVariant.fulfillment_mode is only a catalog planning hint; OQ-PROD-001 decides actual behavior. A made-to-order output still needs a real InventoryItem. Rework never erases rejected output. No customer order, quotation, payment or payroll entity is created here.

Separate approval, schedule, materials, execution and quality state dimensions. Inventory owns ingredient and finished goods reservations/movements. Finance owns settlement/accounting. Production type does not imply price, payment confirmation or customer promise. Source schema gaps are implementation blockers.
