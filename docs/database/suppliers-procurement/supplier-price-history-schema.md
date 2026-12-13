# Supplier Price History

> **Status: Proposed effective-dated quoted price history.** Purchase order revision is the authoritative price actually agreed for a commitment.

## SupplierPriceHistory (`supplier_price_history`)

Proposed columns: `id uuid PK`; `supplier_ingredient_id uuid NOT NULL`; `unit_price numeric(19,6) NOT NULL` (candidate precision/scale); `currency_code char(3) NOT NULL`; `effective_from timestamptz NULL until approved`; `effective_to timestamptz NULL`; `price_status text NOT NULL` candidate `DRAFT|PENDING_APPROVAL|APPROVED|REJECTED|SUPERSEDED`; `quoted_at timestamptz NULL`; `approved_by_user_id uuid NULL`; `approved_at timestamptz NULL`; `source_reference varchar(160) NULL`; `change_reason text NULL`; `created_by_user_id uuid NULL`; `created_at timestamptz NOT NULL DEFAULT now()`.

Only APPROVED rows can be used as an effective supplier price. An approved row needs `effective_from`, approver and timestamp; a rejected/pending/draft row is not current. Price changes append a new row; an old period is closed, never overwritten. Check nonnegative amount, uppercase 3-letter currency shape, valid period (`effective_to > effective_from`), and state/approval evidence. Currency membership and decimal scale require Finance/owner approval; EGP is an illustrative currency only.

This initial model deliberately has one price per SupplierIngredient/currency/effective instant. Quantity tiers are omitted pending explicit requirements: if approved later, introduce a tier key/range and include it in overlap scope. `minimum_order_quantity` is a supplier item order constraint, not a price tier. Do not attempt to encode tiers as overlapping price rows.

Prevent overlapping approved `[effective_from,effective_to)` periods per `(supplier_ingredient_id,currency_code)` with a PostgreSQL exclusion constraint over `tstzrange`; it may require `btree_gist` and custom SQL. If unavailable, serialize on a stable supplier-item/currency key, check/close/insert in one transaction and retain a unique current-period guard. Index `(supplier_ingredient_id,currency_code,price_status,effective_from DESC)` for current-price lookup and `(supplier_ingredient_id,created_at DESC)` for history.

The current supplier quote is a sourcing input only. Each submitted/committed PurchaseOrderRevisionItem snapshots its agreed price, currency and terms, regardless of a later supplier price edit. Supplier prices do not define Inventory valuation: costing and landed-cost treatment remain `OQ-INV-005`/`BR-INV-012`. Scheduled changes use UTC instants. PO invoice/payable matching and supplier balance belong to Finance.

Supplier price approval rules remain unresolved in OQ-PROC-001. `approved_by_user_id`/`approved_at` provide evidence only when an approved workflow exists; they do not establish who may approve or a threshold. FKs to SupplierIngredient and actor are RESTRICT. Retain history for purchasing/audit review; no legal retention period is invented.

**Trace:** FR-PROC-001/004; WF-008; BR-AUD-001; OQ-PROC-001, OQ-INV-005, OQ-FIN-001/002, OQ-AUD-001/002.

