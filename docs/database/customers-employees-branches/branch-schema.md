# Branch Schema

> **Status: Branch foundation field set and lifecycle direction owner-approved in Phase 5.6.1; exact statuses/transitions and wider Phase 4.3 design remain proposed.** A Branch is an operational location within the one approved business, not a tenant or company boundary.

## Entity: `Branch` → `branches`

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Purpose |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; DB UUIDv7 (`uuidv7()`), conditional on compatibility | Stable branch key referenced by other domains. |
| `branch_code` | `branchCode` | `varchar(32)` | NOT NULL UNIQUE | Stable normalized internal code; never recycle after archive. |
| `name_en` | `nameEn` | `varchar(140)` | NOT NULL | English branch name. |
| `name_ar` | `nameAr` | `varchar(140)` | NOT NULL | Required Arabic display name under FS-014. |
| `description_en` / `description_ar` | `descriptionEn` / `descriptionAr` | `text` | NULL | Optional bilingual description. |
| `contact_email` | `contactEmail` | `varchar(254)` | NULL | Public operational branch contact, not a login identifier. |
| `contact_phone` | `contactPhone` | `varchar(16)` | NULL | Optional normalized E.164 phone. |
| `country_code` | `countryCode` | `char(2)` | NOT NULL; no default | ISO 3166-1 alpha-2; do not hardcode Egypt for all future branches. |
| `administrative_area` | `administrativeArea` | `varchar(120)` | NULL | Governorate/province/state. |
| `city` | `city` | `varchar(120)` | NOT NULL | City/locality. |
| `district` | `district` | `varchar(120)` | NULL | District/neighborhood. |
| `address_line_1` | `addressLine1` | `varchar(240)` | NOT NULL | Primary street/building address. |
| `address_line_2` | `addressLine2` | `varchar(240)` | NULL | Optional continuation. |
| `latitude` | `latitude` | `numeric(9,6)` | NULL | Optional coordinates. |
| `longitude` | `longitude` | `numeric(9,6)` | NULL | Optional coordinates. |
| `time_zone` | `timeZone` | `varchar(64)` | NOT NULL | IANA zone name, e.g. `Africa/Cairo`; validate against deployed timezone database. |
| `branch_status` | `branchStatus` | `text` | NOT NULL | Proposed `ACTIVE`, `TEMPORARILY_CLOSED`, `INACTIVE`, `ARCHIVED`; check constrained. |
| `created_at` / `updated_at` | `createdAt` / `updatedAt` | `timestamptz(3)` | NOT NULL; creation default and DB update trigger | UTC instants under FS-008; no competing Prisma `@updatedAt`. |
| `archived_at` | `archivedAt` | `timestamptz(3)` | NULL | Archive instant. |
| `archived_by_user_id` | `archivedByUserId` | `uuid` | NULL FK → `users.id` | Actor archiving the branch. |

There is no `business_id`, `tenant_id`, subscription status, or per-tenant configuration because the approved topology is one business with branches.

**Keys/actions:** PK UUID; unique branch code; actor FK to `users.id` `ON DELETE RESTRICT`. All customer preference, employee assignment, hour, status-history, role-scope, and future catalog/inventory/order references should use `ON DELETE RESTRICT`; archive instead of deleting a branch with history.

**Checks/indexes:** branch code normalized and nonblank; at least one nonblank localized name; uppercase country code; phone NULL or E.164; coordinates both NULL or both present and within latitude/longitude bounds; status/archive timestamp consistency. Unique code index and optional `(branch_status, city)` for directory/admin queries if measured. Do not store `is_open`: current openness is computed from lifecycle status, weekly hours, special hours, timezone/date, and future operational capability rules.

**Branch status versus availability:** Status represents lifecycle/restriction. `ACTIVE` means eligible for ordinary operational evaluation, not necessarily open at this instant. `TEMPORARILY_CLOSED` and `INACTIVE` deny new branch work according to policy; `ARCHIVED` is a terminal administrative state. A calculated opening state is derived from hours/time zone. A future order-acceptance switch is owned by Sales; delivery/pickup modes and capacity by Fulfillment.

**Cross-domain references:** Catalog may reference branches for publication/availability scope; Inventory, Procurement, and Production reference the operational branch; Sales/Orders store the confirmed historical branch; Fulfillment references branch for pickup, zones, slots, and dispatch; Finance may record branch attribution for cash; Identity uses Branch for scoped grants; Customer Management may store a preferred branch. Each module owns its own record and rules; this document does not finalize those schemas or price/stock/fulfillment behavior.

The proposed catalog-side relationship is documented as `BranchProduct`/`BranchProductVariant` in [Phase 4.4](../products-customization/branch-product-availability-schema.md). It does not add fields to Branch or make inventory/orderability/branch pricing Organization-owned.

Phase 4.5 purchase orders, receipts and returns also reference the Phase 4.3 `Branch` for staff scope and receiving destination; procurement details remain in [the Suppliers/Procurement design](../suppliers-procurement/README.md). A Branch reference does not imply purchasing authorization, which must be checked through Identity/RBAC and the approved employee assignment rules.

**Lifecycle/privacy/trace:** Public contact and physical-location data; restrict administration, apply authorized archive flow, and preserve financial/order/inventory references. FR-ORG-001/002/004; BR-ORG-001..004; OQ-ORG-001..004, OQ-ADM-001, OQ-DATA-001, OQ-AUD-001/002.
