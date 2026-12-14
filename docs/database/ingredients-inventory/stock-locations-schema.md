# Stock Locations

> **Status: Proposed physical or controlled virtual slot in one Warehouse.**

StockLocation → stock_locations fields: id uuid PK; warehouse_id uuid NOT NULL; location_code varchar(64); parent_id nullable self-FK; name_en/name_ar varchar(160); location_type text; storage capabilities; is_virtual boolean; status; timestamps/actors/archive. Unique (warehouse_id,location_code) and (warehouse_id,id); self-parent forbidden; parent must share Warehouse through composite FK.

Candidate types: DRY_STORAGE, COLD_STORAGE, FREEZER, PRODUCTION_STAGING, FINISHED_GOODS, DISPATCH, QUARANTINE, DAMAGED, TRANSIT, GENERAL. Configurable labels, not enums. Warehouse has many locations, each location one warehouse. Prevent longer hierarchy cycles using serialized recursive validation. RESTRICT historical refs; parent with children cannot be archived.

Quarantine may be a quality bucket at its physical location or a QUARANTINE location; never deduct the same goods in both dimensions. Transit is a controlled virtual location linked to an open transfer; its branch ownership is undecided and it is never allocatable. Archive requires zero balance, reservation, open transfer, count and waste. Branch is derived through Warehouse, not duplicated. Index warehouse/code and parent/type/status. Trace: FR-INV-002/006; BR-INV-001/004/007; OQ-INV-003/004/006.
