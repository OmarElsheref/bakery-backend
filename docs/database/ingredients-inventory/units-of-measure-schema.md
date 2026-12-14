# Units of Measure

> **Status: Proposed shared catalogue for Procurement, Inventory and future recipes.**

UnitOfMeasure → unit_of_measures: id uuid PK; unit_code varchar(32) unique; name_en varchar(100) required; name_ar nullable; symbol varchar(24) nullable; dimension text MASS/VOLUME/COUNT/LENGTH/PACKAGING; quantity_scale smallint candidate 0..9; is_active boolean default true; timestamps; archived_at nullable. Add UNIQUE(id, dimension) as the referenced key for dimension-aware composite conversion FKs.

Examples KG/G; L/ML; PC/DOZ; BAG/BOX are catalogue rows, not enums. KG/G and L/ML are compatible. Dozen/piece needs an explicit factor. BAG/BOX has no universal conversion; package factors are supplier/item-specific. Symbol does not imply conversion.

Exact numeric stores quantities. quantity_scale is display/input policy, not implicit rounding authorization. Referenced units cannot be deleted or redefined. Procurement and recipes reuse these records. FK RESTRICT. Index (dimension,is_active,unit_code). Trace: FR-INV-002, BR-INV-009, FR-PROC-002, FR-PROD-001 PROPOSED; OQ-INV-006 OPEN.
