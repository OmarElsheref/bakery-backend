# Purchase Order Item Identity and Revision Lines

> **Status: Proposed separation of stable line identity from commercial snapshots.**

## PurchaseOrderItem (`purchase_order_items`)

This entity is a stable identity within a PurchaseOrder and lets later revisions refer to the same logical line without overwriting its old terms. Columns: `id uuid PK`; `purchase_order_id uuid NOT NULL`; `line_number integer NOT NULL`; `line_code varchar(64) NULL` optional stable label; `created_at timestamptz NOT NULL DEFAULT now()`; `archived_at timestamptz NULL` for a line withdrawn from future revisions. Unique `(purchase_order_id,line_number)` and `(purchase_order_id,id)`; line number is never reassigned within the order. FK to PO is RESTRICT. No mutable current ordered quantity/price is kept here.

## PurchaseOrderRevisionItem (`purchase_order_revision_items`)

This additional entity is necessary because quantities, units, supplier SKU, conversion and agreed price can change from one immutable revision to another. One row links `purchase_order_revision_id`, `purchase_order_item_id`, and the future `ingredient_id`/`supplier_ingredient_id`. Proposed commercial snapshots include:

- `line_number_snapshot integer`, `item_code_snapshot varchar(100)`, `description_snapshot varchar(300)`, optional ingredient display code/name snapshots.
- `purchase_unit_id uuid` forward FK to Phase 4.6, plus `unit_code_snapshot varchar(40)` and `unit_label_snapshot varchar(120)`.
- `ordered_quantity numeric(24,9)` candidate, positive; `base_unit_id uuid` forward FK and `base_unit_code_snapshot varchar(40)`; `base_quantity_per_purchase_unit numeric(24,12)` candidate exact conversion snapshot where compatible conversion is established.
- `unit_price numeric(19,6)` candidate, `currency_code char(3)`, optional `line_discount_amount numeric(19,6)`, optional `tax_amount numeric(19,6)`, `line_total numeric(22,6)` candidates. Tax rates/formula and precision are not set.
- Optional supplier item code, expected delivery date, and notes snapshots.

Unique `(purchase_order_revision_id,purchase_order_item_id)` prevents duplicate stable lines in one revision. Composite FKs prove both PO revision and stable item belong to the same PurchaseOrder. The ingredient/supplier-item identity must be compatible at submission; if a substituted item is proposed, it requires an explicit changed revision or approved receipt exception. Checks require positive quantity/conversion, nonnegative unit price/discount/tax, and coherent totals after the approved rounding policy. Currency must match revision currency. Snapshot values are frozen when submitted; no cascade deletes.

All quantities use exact PostgreSQL `numeric`, never float. Decimal precision and conversion rounding remain OQ-INV-006. Do not hard-code a conversion factor or duplicate UnitOfMeasure catalogue. Before submission, Phase 4.6 must provide a compatible conversion to the ingredient's base unit; the PO revision records the exact factor and labels then used. The revision total is recomputed and validated server-side, not trusted from a client.

**Trace:** FR-PROC-002/004; FR-INV-002/008; BR-INV-008/009/012; WF-008/009; OQ-PROC-001/002, OQ-INV-005/006, OQ-FIN-001/002.

