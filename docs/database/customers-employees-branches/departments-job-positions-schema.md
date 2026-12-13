# Departments and Job Positions

> **Status: Proposed organizational catalogues.** Neither catalogue grants an authorization role or permission.

## Entity: `Department` → `departments`

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable department ID. |
| `department_code` | `departmentCode` | `varchar(48)` | NOT NULL UNIQUE | Immutable normalized organization code. |
| `name_en` | `nameEn` | `varchar(120)` | NOT NULL | English directory name. |
| `name_ar` | `nameAr` | `varchar(120)` | NULL | Arabic name when supplied. |
| `description_en` | `descriptionEn` | `text` | NULL | Optional English description. |
| `description_ar` | `descriptionAr` | `text` | NULL | Optional Arabic description. |
| `department_status` | `departmentStatus` | `text` | NOT NULL | Proposed `ACTIVE` or `ARCHIVED`; check constrained. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC audit instants; update authority TBD. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Controlled archive marker. |

FKs: referenced by `EmployeeProfile.department_id` and optional `JobPosition.department_id`, each `ON DELETE RESTRICT`. Checks: nonblank code and at least one nonblank localized name; status/archival timestamp consistency. Index code is unique; index status only if measured admin catalogue queries need it. Archived departments remain readable in employment history and cannot be newly assigned.

**Hierarchy decision:** no parent department is modeled. There is no requirement for organizational hierarchy; a flat catalogue avoids cycle detection, recursive queries, and unclear authorization implications. Add a nullable parent only if a real reporting/catalogue use case is approved, with transaction-level recursive-cycle prevention. Illustrative categories (administration, production, sales, inventory, procurement, finance, marketing, support, delivery) are examples, not seed data or fixed rows.

**Sensitivity/lifecycle/trace:** Low-to-moderate internal organization metadata. Retain referenced archived values; no hard deletion. FR-ORG-003; OQ-ADM-001, OQ-DATA-001.

## Entity: `JobPosition` → `job_positions`

| Column | Prisma field | PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable position ID. |
| `position_code` | `positionCode` | `varchar(48)` | NOT NULL UNIQUE | Stable normalized position code. |
| `title_en` | `titleEn` | `varchar(120)` | NOT NULL | English title. |
| `title_ar` | `titleAr` | `varchar(120)` | NULL | Optional Arabic title. |
| `description_en` / `description_ar` | `descriptionEn` / `descriptionAr` | `text` | NULL | Optional bilingual role description. |
| `department_id` | `departmentId` | `uuid` | NULL FK → `departments.id` | Optional catalogue grouping, not a constraint on all employee assignment policy. |
| `position_status` | `positionStatus` | `text` | NOT NULL | Proposed `ACTIVE` or `ARCHIVED`; check constrained. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz` | NOT NULL | UTC instants. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Controlled archive marker. |

**Keys/actions/checks/indexes:** PK `id`, unique `position_code`, optional department FK `ON DELETE RESTRICT`; check status/timestamp and nonblank title. Index `(department_id, position_status)` for position lists if measured. Archive positions that are referenced; do not change the meaning of an existing code in place.

**Position is not Role:** a title such as Branch Manager is an organizational label. It never creates or changes Phase 4.2 `Role`, `Permission`, or `UserRoleAssignment`. Any future role-assignment template is a controlled recommendation requiring explicit authorization and owner review; no automatic grant is modeled.

**Sensitivity/lifecycle/trace:** Internal organizational catalogue. FR-ORG-003; OQ-ORG-003/004, OQ-ADM-001, OQ-DATA-001.
