# Customer Profile Schema

> **Status: Proposed logical/physical model.** A customer profile is domain data linked to Identity; it does not duplicate the User principal.

## Entity: `CustomerProfile` → `customer_profiles`

**Owner / purpose:** Customer Management records the customer-specific relationship to the common authenticated principal and one optional preferred branch. It does not store the user's name, email, phone, password, language, account status, consent, or authorization role.

| Database column | Prisma field | Proposed PostgreSQL type | Null/default | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `id` | `uuid` | PK; UUIDv7 candidate | Stable customer-profile key. |
| `user_id` | `userId` | `uuid` | NOT NULL UNIQUE FK → `users.id` | Owning identity principal; one customer profile per User. |
| `preferred_branch_id` | `preferredBranchId` | `uuid` | NULL FK → `branches.id` | Optional saved preference, never proof of current cart/order branch or service availability. |
| `profile_status` | `profileStatus` | `text` | NOT NULL | Proposed `ACTIVE` or `ARCHIVED`; check constrained. Not an authentication status. |
| `created_at` | `createdAt` | `timestamptz` | NOT NULL; DB default proposed | Creation instant in UTC. |
| `updated_at` | `updatedAt` | `timestamptz` | NOT NULL; update authority TBD | Last profile/preference change. |
| `archived_at` | `archivedAt` | `timestamptz` | NULL | Profile archival; not the same as User deactivation or anonymization. |

No `customer_code` is proposed because no accepted workflow needs one and the profile UUID plus User link already provide stable identity. If a support-facing code is approved later, it must be generated independently, unique for its full retention lifetime, immutable after issuance, and never reused; a sequence/service should replace collision-prone `MAX()+1` logic.

**Keys and relationships:** PK `id`; unique `user_id`; FK to Phase 4.2 `users.id` with `ON DELETE RESTRICT`; optional FK to Organization `branches.id` with `ON DELETE RESTRICT`. `CustomerAddress` rows belong to the profile. A User can also have an EmployeeProfile; the two one-to-one profiles are intentionally independent.

**Checks and indexes:** status check; `archived_at IS NULL` for `ACTIVE` and non-NULL for `ARCHIVED` if the owner chooses that exact lifecycle rule. Unique `user_id` supports identity lookup. Index `preferred_branch_id` only if branch/customer listing requires it; do not add redundant indexes to unique/FK keys without a query justification.

**Creation boundary:** Identity owns registration and User creation. Customer owns profile creation. If accepted registration must guarantee a profile, one orchestration use case should invoke both owning write contracts in a coordinated transaction (or use an explicitly designed recoverable workflow); neither module directly writes the other's repository. Whether profile creation is mandatory at registration remains a product decision.

**Ownership/privacy/lifecycle:** The authenticated User is the resource owner; every read/change of this profile and its addresses is scoped by `CustomerProfile.user_id`, unless a separately authorized administrative use case applies. `profile_status=ARCHIVED` removes the customer-domain profile from ordinary use but does not disable the User, delete employee membership, or erase financial/order history. Anonymization and retention follow OQ-DATA-001; do not cascade-delete the User.

**No derived totals:** Order count, total spend, loyalty balance, and “lifetime value” are not persisted on the profile. Future reporting can compute a read model with explicit freshness/rebuild policy; a mutable cached number must not become a conflicting source of truth.

**Sensitivity/trace:** Personal relationship and branch preference. Restrict profile lookup and avoid exposing identity data beyond the owning journey. FR-CUS-001/004; BR-CUS-001; OQ-ORG-001, OQ-DATA-001, OQ-AUD-001/002.

## Alternative

Putting customer-specific fields on `users` would couple Identity to customer lifecycle and make a future employee-only account carry customer fields. A separate one-to-one profile cleanly separates ownership and allows both profiles on one principal.
