# Quotation items

QuotationItem (quotation_items) is a line belonging to one immutable QuotationVersion. Fields: UUID PK; quotation_version_id uuid NOT NULL; line_number integer; optional catalog_product_id/product_variant_id UUID refs; item_kind; customer_description_snapshot text; quantity numeric(12,3); unit_label_snapshot varchar(40); unit_price, line_subtotal, discount_allocation, tax_amount, line_total numeric(14,2); currency char(3); bounded customization_snapshot jsonb; optional production cost estimate reference (not customer-facing).

A bespoke cake line may have no permanent Product FK and still retains a clear snapshot description. If Catalog identity is present, verify the product/variant relationship and pin the configuration version. Quantity > 0; all amounts nonnegative; currency matches quotation header; one line number per version. Line and discount allocations sum to header values under the approved exact Decimal and rounding method. Row CHECKs cannot guarantee totals across the version; validate atomically before issuance.

Never expose internal recipe/material/labor cost estimates in customer-facing quote serialization or messages. Cost references are restricted to authorized staff, retained under Finance/Production rules, and not copied into the published quotation terms. Editing a line requires a new version.

**Trace:** FR-CUSTOM-003 PROPOSED, FR-CAT-008 TBD; OQ-CUSTOM-001..004, OQ-CAT-001..003, OQ-FIN-001/002 OPEN.
