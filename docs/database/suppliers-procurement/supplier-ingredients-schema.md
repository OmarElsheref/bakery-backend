# Supplier Ingredient Catalogue Relationship

> **Status: Proposed cross-domain association.** Ingredient and UnitOfMeasure are Inventory-owned cross-domain references defined by the proposed Phase 4.6 design; this Procurement phase does not create either catalogue.

## SupplierIngredient (`supplier_ingredients`)

This is one supplier's purchasable catalogue item mapped to one future Ingredient and a purchase unit/package. It is not the canonical ingredient record and does not say stock exists.

| Column | Type | Null/default | Purpose |
| --- | --- | --- | --- |
| `id` | `uuid` | PK; UUIDv7 candidate | Stable supplier-item mapping. |
| `supplier_id` | `uuid` | NOT NULL FK | Supplier offering. |
| `ingredient_id` | `uuid` | NOT NULL forward FK | Phase 4.6 ingredient reference. |
| `purchase_unit_id` | `uuid` | NOT NULL forward FK | Phase 4.6 UnitOfMeasure used for supplier ordering. |
| `supplier_item_code` | `varchar(100)` | NOT NULL | Supplier's own item code. |
| `packaging_key` | `varchar(80)` | NOT NULL DEFAULT `STANDARD` | Stable supplier pack/variant identifier; not a conversion rule. |
| `supplier_description` | `varchar(300)` | NULL | Vendor item text, not canonical Ingredient name. |
| `minimum_order_quantity` | `numeric(24,9)` candidate | NULL | Minimum in the referenced purchase unit. |
| `order_increment_quantity` | `numeric(24,9)` candidate | NULL | Optional increment/multiple in purchase unit. |
| `lead_time_days` | `integer` | NULL | Supplier-specific estimate. |
| `is_preferred_for_business` | `boolean` | NOT NULL DEFAULT false | Candidate business-wide preference only. |
| `purchasing_notes` | `text` | NULL | Restricted internal note, not a replacement for structured terms. |
| `item_status` | `text` | NOT NULL DEFAULT ACTIVE | Candidate ACTIVE/ARCHIVED. |
| `created_at`, `updated_at` | `timestamptz` | NOT NULL DEFAULT now() | UTC instants. |
| `archived_at` | `timestamptz` | NULL | Controlled archive. |

Unique `(supplier_id,supplier_item_code)` and `(supplier_id,ingredient_id,purchase_unit_id,packaging_key)` prevent duplicate supplier item/pack definitions. A partial unique on `ingredient_id WHERE is_preferred_for_business AND item_status='ACTIVE' AND archived_at IS NULL` permits at most one business-wide preferred source per ingredient if this proposal is accepted. If preference differs by branch, replace it with an explicit branch-scoped sourcing-preference model; do not set multiple global booleans and infer a winner. The preferred flag does not force purchase from that vendor.

Checks enforce nonblank supplier item code and package key, `minimum_order_quantity > 0` when supplied, `order_increment_quantity > 0`, and nonnegative lead time. Supplier FK uses RESTRICT; external ingredient/unit FKs should also be RESTRICT. Index `(ingredient_id,item_status,supplier_id)` and `(supplier_id,item_status,ingredient_id)` only for sourcing/admin queries. SupplierItem archival retains PO/revision/price references.

Do not copy Ingredient name, base unit, density, recipe facts, conversion matrix, inventory status, supplier availability, or stock balance into this association. A PO revision snapshots the item description, selected unit code/label and exact approved conversion. Unit compatibility and conversion must be provided by Phase 4.6 and OQ-INV-006; no independent conversion is introduced here.

**Trace:** FR-PROC-001/002; FR-INV-002; BR-INV-009; WF-008/009; OQ-PROC-001, OQ-ORG-003, OQ-INV-006.



The target Ingredient and shared UnitOfMeasure are now specified in [Phase 4.6](../ingredients-inventory/ingredients-schema.md) and [its UOM catalogue](../ingredients-inventory/units-of-measure-schema.md); item-specific package conversion is defined in [conversion design](../ingredients-inventory/unit-conversions-schema.md). OQ-INV-006 remains open.
