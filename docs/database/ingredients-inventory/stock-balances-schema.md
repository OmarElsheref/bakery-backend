# Stock Balances

> **Status: Proposed transactionally maintained projection.** Posted movement entries are history; balances are contention-safe current view.

StockBalance → stock_balances fields: id uuid PK; inventory_item_id FK; stock_location_id FK; nullable inventory_lot_id FK; quality_state; on_hand_base_quantity numeric(24,9) candidate default 0; reserved_base_quantity same; last_movement_entry_id nullable; row_version bigint; updated_at timestamptz.

Grain is item + location + nullable lot + quality. Branch/Warehouse totals are derived joins, never mutable duplicate totals. Non-lot-tracked items use a NULL-lot bucket. AVAILABLE formula: available = on-hand minus reserved. Other states have reserved = 0 and available = 0. No separate blocked quantity. Checks prohibit negative on-hand/reserved and reserved > on-hand; transaction locks enforce eligibility across rows.

Unique NULL-safe grain: PostgreSQL 15+ UNIQUE NULLS NOT DISTINCT or separate partial unique indexes for null/non-null lot. Ordinary NULL-distinct unique indexes allow duplicate NULL bucket rows. Confirm server/Prisma support.

Every movement entry updates its balance in the same transaction. Use conditional/versioned update or row lock, append entry, update projection and commit. Reconcile signed ledger entries by grain; repairs are explicit and audited, never silent. Negative stock disabled pending OQ-INV-003. Index unique grain; location/item/state; item/state/location; optional lot lookup. Trace: FR-INV-002/003/005; BR-INV-001/003/006; NFR-CONC-001/TX-001.
