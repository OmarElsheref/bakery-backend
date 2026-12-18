# Consolidated indexing strategy

Indexes are proposals tied to query shapes in the phase documents. No performance improvement is claimed without plans and measurements.

| Query family | Leading key/order candidates | Constraints and cost |
|---|---|---|
| Login and identity resolution | kind + canonical identifier; user + identifier state; active session by user/expiry | Partial unique indexes need normalization and PostgreSQL/Prisma review; avoid indexing secret hashes for broad queries. |
| RBAC/branch administration | user-role scope + active state; employee + branch + active range; branch/status | Avoid duplicate single-column FK indexes where composite index prefix covers actual query. |
| Catalog browse | publication/status + category/product ordering; product and variant lookup; branch offering | Add only filters required by actual search; full text/trigram/search extension not approved. |
| Procurement | supplier/status; PO branch/status/date; revision/item lookup; receipt/status/date | Avoid indexing all optional metadata or low-selectivity state alone. |
| Inventory | balance unique grain item/location/lot/quality; lot item/expiry; movement item/location/time | FEFO uses eligibility and expiry; validate sort/index against query plans. |
| Production | due schedule/branch/state; resource allocation window; batch/order state; recipe version | Temporal overlap/exclusion support is version-dependent; do not substitute a speculative composite. |
| Sales/order history | cart owner/branch/status; quote/order customer+created time; queue branch/status/time; line parent/sequence | Keep unique business reference and idempotency constraints; use descending time where supported/needed. |
| Finance reconciliation | provider account+provider reference; pending attempts/next time; payment/order/customer; settlement date/state | Protect callback uniqueness; redact sensitive attributes and avoid indexing raw provider payload. |
| Fulfillment | branch/service date/slot/state; active reservation expiry; assignment employee/status | Capacity reservation predicates require atomic claim; partial indexes need custom migration review. |
| Marketing/loyalty | promotion state/effective window; coupon digest lookup; customer transaction/lot expiry; active reservation | Hash private codes; avoid indexes exposing plaintext secrets or unnecessary customer traits. |
| Content/notifications/support | published page key; banner branch/placement/window/order; recipient unread/time; delivery state/next attempt; support queue branch/status/priority/time | Unique nullable branch scopes need NULLS NOT DISTINCT or expression alternatives verified against minimum PostgreSQL. |
| Files/audit/reliability | file classification/state/created; scan queue; audit time/actor/action/resource/correlation; outbox state/next attempt; consumer/event | Large audit/outbox indexes increase write/storage cost; define retention and partitioning only after volume evidence. |
| Settings/privacy/reporting | key/scope/effective; pending request/status/time; owner report date dimensions | Avoid speculative reporting indexes; source ledgers remain authoritative. |

Every proposed index should be recorded with table, name, columns/order, method, uniqueness/predicate, supported query, write/storage cost, and Prisma implementation method. Remove overlapping FK indexes only after confirming the relevant composite prefix and query plan.
