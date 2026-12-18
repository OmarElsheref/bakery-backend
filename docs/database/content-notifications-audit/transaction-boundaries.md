# Transaction boundaries and concurrency

All local state and its audit/outbox intent should commit together when the action requires evidence/publication. Never hold a DB transaction across storage, scanner, email/SMS/push provider, Sales/Finance/Production/Inventory network or application calls. Cross-owner workflows use typed commands/events, shared IdempotencyKey, ProcessedEvent, stable correlation, and reconciliation. No distributed ACID is implied.

| Operation | Atomic local boundary and guard |
|---|---|
| Draft content edit | Compare row_version; write draft/sections and audit |
| Publish/schedule/unpublish/rollback | Lock page; validate targets and times; update pointer/publication record plus outbox; one active publication |
| Banner/collection edit | Validate File scan, typed destination and active target; unique scope/order |
| Submit custom request | Authenticate owner; create version/request/status history and idempotency result |
| Clarification/revision | Append version/message/history; invalidate old feasibility snapshots |
| Feasibility assessment | Persist owner-response snapshot idempotently; do not reserve stock/resources |
| Issue quotation | Validate header against item rows/financial rules; pin request/feasibility versions; issue status/version atomically |
| Accept quotation | Lock quote; validate exact current version and expiry; acceptance + history + idempotency |
| Convert to Sales Order | Sales-owned command creates one pending Order/OrderItems; acceptance has unique order link; outbox recovery |
| Deposit/payment | Finance alone records verified PaymentTransaction/Allocation; callbacks deduped; no local deposit balance |
| Production release | Check order/payment/feasibility; Production and Inventory owner commands with recovery; no indefinite pre-accept hold |
| Favorite create/remove | Unique customer/product upsert/delete marker; authenticate owner |
| Review submit | Validate ownership/eligibility; insert review/version; unique eligible order item; queue moderation |
| Review moderate/publish | Lock review/version; append history and pointer change; update/invalidate aggregate projection |
| Reply/report | Append message/report, uniqueness/rate guard, audit |
| Rating aggregate | Rebuild/query from eligible current public versions; projection is repairable |
| Notification create | Unique source event/type; template version snapshot; bounded recipient batches |
| Preference/consent change | UserConsent write stays in Identity; preference history and suppression intent idempotent |
| Delivery attempt | Persist attempt before external call; call provider outside transaction; persist result/event afterward |
| Provider callback | Verify signature externally; dedupe provider event and monotonic delivery transition in one transaction |
| Device token bind | Lock token hash; revoke previous owner and bind new User atomically |
| Support ticket/message | Create ticket/message/history with owner idempotency; redact internal visibility in every read |
| Support assignment/status | Lock ticket or compare row version; close old assignment and append new assignment/history |
| File finalization/scan | Store metadata and scan result state; exact digest/version; object operations recover separately |
| File access | Authorize typed owner, visibility and scan state; write restricted audit intent/result per policy |
| Audit event | Append action evidence with source write when required; immutable insert |
| Outbox claim/delivery | Short lease transaction; external work outside; attempt and state update afterward |
| Consumer effect | ProcessedEvent dedupe + local effect in same transaction; cross-owner command idempotent |
| Background job | Claim/lease compare-and-swap; execute idempotent operation; record state/result |
| Settings change | Check expected version, validate and insert new immutable version/update pointer plus audit/outbox |
| Retention/privacy action | Preview owner records/holds; execute scoped owner operations idempotently; preserve completion evidence |

Use deterministic lock order (page/quote/ticket/account before child rows), unique operation references, optimistic row versions, and bounded retry only for known transient conflicts. At-least-once event delivery is expected. Reconciliation and owner decisions are required when external outcomes are unknown.
