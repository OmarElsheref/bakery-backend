# Order Item Option Snapshots

`OrderItemOption` (`order_item_options`) is an immutable accepted selection snapshot. Fields: `id uuid PK`; `order_item_id`; optional original Catalog group/value/version UUIDs; bilingual group and option name snapshots; option code if useful; selected quantity; exact applied price adjustment and currency; pricing basis/scope; minimal production-resolved value; created timestamp. Keep source IDs nullable so historical rendering still works if Catalog record is archived under a legally approved retention path; no current Catalog price lookup is allowed.

One OrderItem has zero or more selected option snapshots. Preserve text selections only when needed to explain the purchased configuration; inscription and special instruction content has restricted access and a retention basis. Enforce positive selected quantity and line currency. Price snapshot is copied at quote acceptance, not recalculated. FK to order item is RESTRICT; optional Catalog refs are RESTRICT or SET NULL only if historical scalar labels remain sufficient and owner approves deletion. Index `(order_item_id, created_at)`; avoid name indexes unless reporting use exists.

Trace FR-CAT-004/005, FR-SALES-005, BR-PRC-005, BR-SALES-004, NFR-DATA-002; OQ-CAT-002/003, OQ-SALES-003, OQ-DATA-001.
