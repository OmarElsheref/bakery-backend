# Warehouses

> **Status: Proposed branch-owned storage grouping.** A Warehouse is neither a tenant nor a Branch.

Warehouse → warehouses fields: id uuid PK; branch_id uuid NOT NULL FK Branch; warehouse_code varchar(64); name_en/name_ar varchar(160); warehouse_type text candidate RAW_MATERIALS/FINISHED_GOODS/PACKAGING/CENTRAL/BRANCH/MIXED; manager_employee_id nullable FK Employee; status; actor IDs; UTC timestamps; archived_at nullable.

Unique (branch_id,warehouse_code) and (branch_id,id) support ownership-safe FKs. A Branch has many Warehouses; each Warehouse belongs to exactly one Branch. Codes are scoped. Central warehouse must belong to an actual nominated Branch; no null-branch shared tenant is inferred. Manager must be authorized and assigned under existing scope policy.

Types classify use, not stock. FKs RESTRICT. Archive only with no active locations, stock, reservations, transfers, counts or waste. Index branch/status/type and manager only if queried. Trace: FR-INV-002, BR-INV-001/007, BR-ORG-003; OQ-ORG-003, OQ-INV-003/004/006.
