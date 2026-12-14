# Production Equipment

`ProductionEquipment` -> `production_equipment`: UUID, Branch FK, unique branch/equipment code, bilingual name, equipment type text/catalog reference, optional ProductionWorkstation FK, capacity quantity/unit, status `ACTIVE|UNAVAILABLE|MAINTENANCE|RETIRED`, setup/cleaning minutes, availability metadata, actor/timestamps. Examples include ovens, mixers, chillers, freezers and packing equipment; no maintenance subsystem is created.

`EquipmentCapability` joins equipment to ProductionCapability with effective dates and optional measurable capacity. An equipment row belongs to one branch; if attached to a workstation, branch IDs must match. A step may require one or more capabilities, and scheduling validates both machine capability and quantity/capacity. Equipment capacity unit must match its associated rule; exact units reference UnitOfMeasure where quantity-based.

Availability changes are audited; an unavailable/maintenance unit cannot receive a live resource allocation. A maintenance integration may later provide a typed maintenance block/source, but no generic polymorphic source is proposed. Retire only after historical schedule references remain resolvable. Index `(branch_id,status,workstation_id)` and `(equipment_type,status)`. Trace OQ-PROD-003/004.
