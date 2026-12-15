# Saved Customer Addresses

> **Status: Proposed.** Saved addresses are mutable customer-owned convenience records. They are not historical order delivery addresses.

## Entity: `CustomerAddress` → `customer_addresses`

**Owner / purpose:** Customer Management stores reusable delivery addresses and per-address recipient details. Sales/Orders copies a confirmed delivery address into the proposed immutable snapshot described in [Phase 4.8](../cart-orders-pricing/order-addresses-schema.md); it must never keep a mutable FK as the only historical evidence.

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable saved-address key. |
| `customer_profile_id` | `customerProfileId` | `uuid` | NOT NULL FK → `customer_profiles.id` | Owner. |
| `label` | `label` | `varchar(60)` | NULL | User-facing label, e.g. home/work; not authoritative address data. |
| `recipient_name` | `recipientName` | `varchar(160)` | NOT NULL | Recipient at this saved destination; may differ from account display/name. |
| `recipient_phone` | `recipientPhone` | `varchar(16)` | NULL | Optional E.164 number for this delivery. It is not a login identifier and must not overwrite `UserIdentifier`. |
| `country_code` | `countryCode` | `char(2)` | NOT NULL; no default selected | ISO 3166-1 alpha-2 code; `EG` is a likely first market but is not hardcoded as universal policy. |
| `administrative_area` | `administrativeArea` | `varchar(120)` | NULL | Governorate/province/state or equivalent. |
| `city` | `city` | `varchar(120)` | NOT NULL | Locality needed to identify a delivery destination. |
| `district` | `district` | `varchar(120)` | NULL | Neighborhood/district when used locally. |
| `street` | `street` | `varchar(180)` | NULL | Street/road name. |
| `building_number` | `buildingNumber` | `varchar(40)` | NULL | Building or property number; alphanumeric to support local formats. |
| `floor` | `floor` | `varchar(40)` | NULL | Optional floor/level; do not require internationally. |
| `apartment` | `apartment` | `varchar(40)` | NULL | Optional unit/apartment; do not require internationally. |
| `postal_code` | `postalCode` | `varchar(24)` | NULL | Optional because many destinations do not use or require one. |
| `address_line_1` | `addressLine1` | `varchar(240)` | NOT NULL | Human-readable primary address fallback for formats not captured by structured fields. |
| `address_line_2` | `addressLine2` | `varchar(240)` | NULL | Optional supplemental details. |
| `landmark` | `landmark` | `varchar(240)` | NULL | Optional delivery landmark. |
| `delivery_instructions` | `deliveryInstructions` | `varchar(500)` | NULL | Optional operational note; prohibit sensitive secrets and enforce length. |
| `latitude` | `latitude` | `numeric(9,6)` | NULL | Optional latitude. |
| `longitude` | `longitude` | `numeric(9,6)` | NULL | Optional longitude. |
| `is_default` | `isDefault` | `boolean` | NOT NULL DEFAULT false | Explicit preferred saved address for this customer. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Creation instant. |
| `updated_at` | `updatedAt` | `timestamptz` | NOT NULL; update authority TBD | Last edit; changing this row does not change old order snapshots. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Soft archival timestamp. |

**Keys/actions:** PK `id`; FK `customer_profile_id` to `customer_profiles.id` with `ON DELETE RESTRICT`. Sales order snapshot retains its own scalar copy and order/branch FKs under future Phase 4.8 ownership, not a cascade relation to this mutable row.

**Required vs optional proposal:** Require recipient name, country, city, and `address_line_1`. Keep administrative area, district, street/building/floor/apartment, postal code, landmark, phone, and coordinates optional. The structured fields improve Egyptian delivery instructions while the two address lines support international forms and ambiguous local addressing. The owner and fulfillment workflow must approve minimum delivery data before implementation.

**Checks and indexes:** country is uppercase two-letter code after application ISO validation; phone is NULL or normalized E.164; latitude between -90 and 90; longitude between -180 and 180; both coordinates are NULL or both non-NULL; lengths are bounded by varchar/check constraints. Proposed partial unique index: `(customer_profile_id) WHERE is_default AND archived_at IS NULL`. Query index `(customer_profile_id, archived_at, created_at DESC)` supports the owner’s address list. Do not index full address text without a defined search use case.

**Default behavior and concurrency:** At most one active default is enforced by the partial unique index, not by a read-then-write check alone. Setting a default locks the CustomerProfile row, clears the old active default and sets the new one in the same transaction. Creating the first active address may make it default only if that default policy is approved. Archiving a default must atomically promote an explicitly selected replacement; if none is supplied, the proposed fallback is “no default” and checkout requires explicit address selection. Never choose an arbitrary address silently. A concurrent conflict retries/reports a safe conflict after re-reading.

**Deletion, ownership, sensitivity:** Customer ownership is mandatory; path/body-supplied customer IDs are not trusted. Archive instead of physical delete while history, support, or legal retention needs the record. Address text, phone, coordinates, and instructions are sensitive personal data; encrypt backups, restrict staff access by purpose, do not log values, and do not expose them to unauthorized branch staff. Retention and erasure follow OQ-DATA-001; there is no invented statutory period.

**Trace:** FR-CUS-002; BR-CUS-001, BR-AUD-001; OQ-ORG-001, OQ-FUL-001/002, OQ-DATA-001, OQ-AUD-001/002.

## Saved record versus order snapshot

At confirmation, Sales/Orders copies the applicable recipient, address, contact, and selected branch facts into its immutable order delivery snapshot. Later customer edits/archive affect future choices only. Current `UserIdentifier` contact and order-time recipient phone are distinct: a customer may use an alternate receiver number without changing login identity. Proposed snapshot fields and correction behavior are in [Phase 4.8](../cart-orders-pricing/order-addresses-schema.md); retention remains OQ-DATA-001.
