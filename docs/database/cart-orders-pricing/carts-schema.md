# Cart Schema

> Logical proposal only. Candidate table `carts`; Prisma model `Cart`.

## Purpose and fields

A cart is mutable authenticated customer intent scoped to an explicitly selected branch. Candidate fields:

| Field | Type | Null/default | Meaning |
|---|---|---|---|
| `id` | uuid | PK; generator TBD | Cart ID |
| `customer_profile_id` | uuid | NOT NULL | Customer owner |
| `branch_id` | uuid | NOT NULL | Selected branch context |
| `status` | text/approved enum | NOT NULL; `ACTIVE` candidate | Cart lifecycle |
| `currency_code` | varchar(3) | nullable until quote | Pricing context; currency open |
| `version` | bigint | NOT NULL, default 1 | Optimistic concurrency token |
| `last_activity_at` | timestamptz | NOT NULL | Activity/retention input |
| `expires_at` | timestamptz | nullable | Only after retention policy approved |
| `converted_order_id` | uuid | nullable, UNIQUE | Result after conversion |
| `created_at`, `updated_at` | timestamptz | NOT NULL, UTC | Lifecycle instants |

Required typed FKs: CustomerProfile, Branch; optional converted Order. Use `RESTRICT` on all durable parents. Customer deletion must never cascade through confirmed commercial history. The cart itself is retained and marked inactive/expired per approved retention rules.

## Constraints and indexes

Candidate unique partial index `(customer_profile_id, branch_id) WHERE status='ACTIVE'` prevents duplicate active carts per customer/branch. This needs PostgreSQL partial-index SQL and the owner must approve whether one active cart is per branch or per customer (OQ-SALES-001/002). `version > 0`; `expires_at > created_at`; converted status and order reference must agree. Candidate indexes: `(customer_profile_id, status, last_activity_at DESC)`, `(status, expires_at)`, and branch/status/update-time for staff queues.

Customer ownership is enforced in application authorization, not inferred from UUID. Staff access requires permission plus branch scope. Cart add/edit does not reserve stock. Trace FR-SALES-001 APPROVED, FR-SALES-003 PROPOSED, BR-SALES-001 APPROVED, NFR-DATA-001/002, NFR-CONC-001; expiry, quantity caps and uniqueness scope remain open.
