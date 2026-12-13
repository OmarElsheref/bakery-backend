# Supplier Contacts and Addresses

> **Status: Proposed supporting entities.** Contact information is business contact data and may still identify individuals; limit access and retention.

## SupplierContact (`supplier_contacts`)

One Supplier has zero or many contacts. Proposed fields: `id uuid PK`; `supplier_id uuid NOT NULL`; `contact_name varchar(180) NOT NULL`; `job_title varchar(120) NULL`; `email varchar(254) NULL`; `phone varchar(32) NULL`; `contact_type text NULL` (candidate commercial, delivery, accounts, quality; values are data, not a global enum); `is_primary boolean NOT NULL DEFAULT false`; `contact_status text NOT NULL DEFAULT ACTIVE`; `created_at/updated_at timestamptz NOT NULL DEFAULT now()`; `archived_at timestamptz NULL`; optional `created_by_user_id uuid`. Use FK to Supplier `ON DELETE RESTRICT`, unique active primary `(supplier_id)` where `is_primary AND archived_at IS NULL`, and index `(supplier_id,contact_status,contact_name)`. Do not require a phone and email both; one reachable channel policy needs owner input. Do not create User accounts for supplier staff in this model.

## SupplierAddress (`supplier_addresses`)

One Supplier has zero or many address records. Proposed fields: `id uuid PK`; `supplier_id uuid NOT NULL`; `address_type text NOT NULL` candidate `BILLING|OPERATIONAL|OTHER`; `label varchar(120) NULL`; `country_code char(2) NOT NULL`; `administrative_area/city/district varchar(120) NULL`; `address_line_1 varchar(240) NOT NULL`; `address_line_2 varchar(240) NULL`; `postal_code varchar(32) NULL`; `is_primary boolean NOT NULL DEFAULT false`; `address_status text NOT NULL DEFAULT ACTIVE`; `created_at/updated_at timestamptz NOT NULL DEFAULT now()`; `archived_at timestamptz NULL`; optional actor User FK. Country-specific address completeness remains flexible. Check country format, nonblank line 1, valid status, and archive consistency. Restrict delete; preserve a frozen supplier/address snapshot on each submitted PO revision rather than assuming the current address remains historical truth.

Enforce at most one active primary per `(supplier_id,address_type)` with a partial unique index; if the business wants one global primary address instead, change the key after owner decision. Index `(supplier_id,address_type,address_status)` for procurement selectors. Address type is not a legal designation: “registered office” is not required unless verified by the owner/legal process.

## Data protection and lifecycle

Business contacts and addresses are not public catalog content. Restrict to authorized procurement/finance functions; expose only the minimum contact needed to prepare or receive a purchase. Avoid copying contact name/phone into generic notes. PO revision snapshots preserve the vendor/address terms used at submission/commitment. Archival prevents new selection while historical documents retain their origin. No legal retention period is invented; OQ-DATA-001 and audit decisions govern review and deletion/anonymization.

**Trace:** FR-PROC-001/002; WF-008/009; BR-AUD-001; OQ-PROC-001, OQ-ORG-003, OQ-DATA-001, OQ-AUD-001/002.

