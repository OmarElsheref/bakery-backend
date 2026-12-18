# Quotation versions

QuotationVersion (quotation_versions) is immutable once ISSUED to a customer or accepted. Proposed fields: UUID PK; quotation_id uuid; version_number integer; custom_request_version_id uuid; feasibility_assessment_id uuid; currency char(3); subtotal, discount_total, tax_total, delivery_amount, total_amount, deposit_amount, remaining_amount numeric(14,2); terms/inclusions/exclusions/cancellation text snapshots; valid_from/valid_until timestamptz; prepared_by_user_id and optional approved_by_user_id; issued_at; supersedes_version_id.

Checks: version number positive; monetary values nonnegative; currency explicit; total equals subtotal less discount plus tax and delivery under approved rounding; deposit not greater than total; remaining equals total less required deposit. Because line sums and rounded allocations cross rows, validate transactionally and recheck before issue. Unique quote/version. If 72-hour validity or a 50% deposit is shown in an example, it is not a default.

Draft may be revised before issue. An issued version cannot be edited; issue a new version and mark the prior one SUPERSEDED via history. Acceptance always binds an exact version and terms hash. Changing a prepared quotation's currency, item, tax, discount, validity, or deposit creates a new version. Do not recalculate historical versions from current Catalog or Marketing rules.

**Trace:** FR-CUSTOM-003 PROPOSED, FR-CUSTOM-004 TBD, BR-CUSTOM-001 PROPOSED; OQ-CUSTOM-001..003, OQ-FIN-001/002/007 OPEN.
