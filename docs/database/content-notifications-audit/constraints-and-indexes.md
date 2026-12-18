# Constraints, relationships, and indexes

These are candidate PostgreSQL invariants. Prisma annotations cannot express every cross-row, partial, exclusion, append-only, or concurrency rule. Exact DDL waits for owner decisions and pinned versions.

## Keys, checks, and deletion

| Area | Database-enforced candidate | Transaction/application invariant | Delete action |
|---|---|---|---|
| Content pages | unique page_key; page/version unique number; valid state/time; section order unique per version | current pointer belongs to page and published version; no overlapping scheduled publication | RESTRICT; archive |
| Banner/collection | unique banner code; placement range/priority; unique banner/placement/branch with NULL treated as equal; unique collection code and collection/product/order | destination matches exactly one typed target; target is public; dynamic rule bounded | RESTRICT |
| Custom request | unique request_number; positive servings; budget amount/currency paired; unique request/version | customer and request/version/branch relationships consistent; workflow edge valid | RESTRICT |
| Feasibility | unique request-version/branch/assessment version; expiry after assessment | snapshot freshness; no implied stock/capacity reservation | RESTRICT |
| Quotation | unique quote number and quote/version; positive version; currency present; nonnegative numeric amounts; end after start | line totals and discounts equal header, accepted version is current/issued/unexpired | RESTRICT; supersede |
| Acceptance/order conversion | unique idempotency operation; at most one active accepted version; unique optional Sales Order link | terms hash matches immutable version; request/customer/order ownership match | RESTRICT |
| Favorites | unique active customer/product | authenticated actor maps to owner profile | RESTRICT |
| Reviews | rating 1..5; unique review/version; unique qualifying order item when verified-purchase policy accepted | order item belongs to customer and same product; published pointer selects approved version | RESTRICT; controlled anonymization |
| Notification | unique template key/purpose/channel/language; unique template/version; valid state transitions | registry type/purpose/channel allowed; consent current at dispatch | RESTRICT/controlled expiry |
| Recipients/delivery | unique notification/user; unique logical recipient/channel; unique delivery attempt number; provider event unique | no status regression; duplicate callbacks idempotent; no delivery after suppression | RESTRICT |
| Device token | unique active token hash; one active owner | switching account revokes prior binding before new binding | RESTRICT then revoke |
| Support | unique ticket number; one active assignment partial index; valid rating/survey values | message visibility and assignment actor permission; status graph | RESTRICT |
| File | unique file/version and file-variant profile; positive byte size; digest size; scan outcome enum | public use requires clean exact version, safe MIME and domain publication | RESTRICT; lifecycle-controlled delete |
| Audit | unique event ID; event/schema code bounds; snapshot size cap | append-only role boundary; no secrets/unauthorized PII | no cascade; retention process |
| Outbox/consumer | unique event ID and owner sequence; unique consumer/event; unique event/consumer/attempt number; FKs to shared DomainEventOutbox | atomic outbox plus source write; dedupe plus consumer effect | retained for replay horizon |
| Jobs | unique job type/operation key; attempt count nonnegative | lease compare-and-swap; idempotent work and bounded retries | controlled retention |
| Settings | unique key/scope with NULL branch treated as equal; unique key/scope/version; valid scope/branch nullability; effective end > start | value matches registry; no overlap; immutable historical versions | RESTRICT/archive |
| Retention/privacy | unique policy category/version; valid range/status | verified identity, legal hold, owner approvals before deletion/export | RESTRICT |

UUID FKs should be indexed on lookup/join paths. Prefer RESTRICT for historical relations; avoid broad ON DELETE CASCADE across customer, payment, file, audit, review, quote, support, or event records. Use SET NULL only for optional actor identity when retention policy explicitly permits it and preserve non-identifying actor kind/reference where lawful.

## Query-driven indexes

| Query | Candidate index |
|---|---|
| Public page and current version | page_key unique; publication state/current version; scheduled state/effective_at |
| Active banners | placement/branch/enabled/start/end/priority; partial enabled index if supported |
| Collection membership | collection_id/display_order; product_id/collection_id |
| Customer request view | customer_profile_id/created_at DESC; state/branch/updated_at |
| Request/quote expiration | state/valid_until partial index; request/version |
| Quotation lookup | quote_number unique; customer/status/created_at; quotation/version unique |
| Favorites | customer_profile_id/created_at DESC; unique customer/product |
| Reviews | product/publication state; customer/time; moderation queue state/created_at; order_item unique |
| Unread notifications | recipient_user_id/read_at/created_at DESC; expiry partial index |
| Delivery retry | state/next_attempt_at; provider_message_id; provider event unique |
| Support queue | branch/state/priority/updated_at; assignment employee/state |
| File cleanup/security | classification/state/created_at; scan state/time; digest unique; reference and hold checks |
| Audit investigation | occurred_at; actor/action/time; resource kind/id/time; branch/action/time; correlation ID |
| Outbox/jobs | state/next_attempt_at/created_at; lease expiry; consumer/event unique |
| Settings/privacy | key/scope/effective time; pending request status/created_at; retention category/effective time |

## PostgreSQL and Prisma notes

Partial unique indexes for active versions/assignments/tokens, exclusion constraints for temporal overlaps, deferrable composite FKs, CHECK constraints, JSONB validation, row-level locks, SKIP LOCKED, trigger/role append-only enforcement, and serializable retries may need custom SQL. Prisma support varies by major version. JSON is bounded and schema-validated by owner; it does not replace typed FKs. Decimal uses PostgreSQL NUMERIC with explicit currency. UUIDv7 is a candidate; built-in uuidv7() requires PostgreSQL 18+. No constraint or index has been executed.
