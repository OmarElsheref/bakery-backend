# Open Decisions and Readiness Blockers

> **All policies below remain OPEN / OWNER DECISION REQUIRED in their source registers unless explicitly approved there.** Phase 4.3 records a reviewable proposal only.

**Phase 5.6.1 reconciliation:** The owner separately approved the Phase 5.6.1 Branch foundation field set and lifecycle direction. The required bilingual names, IANA timezone with no default, historical archive and no destructive cascade are not open questions now. Exact branch status values/transitions, archive actor/time consistency, and unrelated profile/employment/schedule/business behavior remain open. See [remaining foundation decisions](../final-review/foundation-schema-remaining-decisions.md).

## Customer and checkout decisions

| Source | Decision still needed | Schema/workflow impact |
| --- | --- | --- |
| FR-CUS-001 / OQ-ID-001, OQ-DATA-001 | Must customer profile be created at registration or later? What exact personal fields/purposes are needed? | Whether User+CustomerProfile creation is mandatory/atomic, and the minimum profile data. |
| FR-CUS-002 / OQ-ORG-001, OQ-FUL-001/002, OQ-DATA-001 | Address fields needed for delivery; require recipient phone? Default behavior when default is removed/archived? Who can administer addresses and for what purpose? | Field requiredness, fallback, staff visibility, geocoding, snapshot and retention. Suggested fallback is no default and explicit checkout choice; not approved. |
| FR-CUS-003 | Favorite semantics and ownership integration. | Favorites remain outside this schema and likely Customer/Catalog-owned. |
| FR-CUS-004 / OQ-ID-005, OQ-ENG-002, OQ-DATA-001 | Which typed customer preferences have an approved purpose, legal basis, access, consent, retention and deletion behavior? | Whether any CustomerPreference entity is warranted; current proposal omits it. |
| OQ-ORG-001 | Branch suggestion source, saved preference, explicit confirmation, guest behavior, fallback, branch changes before checkout. | CustomerProfile.preference is not selected branch; Cart/Sales persist confirmed current context; revalidate at checkout. |
| OQ-ORG-002 / BR-ORG-002 | Branch-specific product price policy. | No price or product availability tables are added here. |
| OQ-SALES-002 / OQ-FUL-004 | Cart expiry, price freshness, and branch change after checkout. | Which current/historical branch reference belongs to cart/order and what can be changed. |

## Employee and authorization decisions

| Source | Decision still needed | Schema/workflow impact |
| --- | --- | --- |
| FR-ORG-003 / OQ-ORG-003 | May employees serve multiple branches, overlap during transfer, choose a primary branch, and who approves assignment? | Active/date-range uniqueness, primary branch rule, expected actor/approver and transfer lifecycle. |
| OQ-ORG-003/004, OQ-ADM-001 | Employment statuses, types, manager eligibility, department/position catalogue, staff onboarding, and admin screens. | Candidate status/type values, whether branch membership is mandatory, approval/reason fields. |
| OQ-ORG-004 / OQ-ID-004/006/007 | What happens to Identity roles, sessions, and business-wide grants on leave, suspension, termination, or rehire? | Which grants to revoke/suspend, authorization-version invalidation, whether sessions remain valid, and account-vs-employment policy. |
| OQ-AUD-001/002, OQ-DATA-001 | Which employment/address/branch changes are immutable evidence, reviewable, and retained for how long? | History access, reason requirements, actor null policy, deletion/anonymization. |
| Employee code | Is a human-friendly stable code actually used in business workflows? | If not, remove before migration; if yes, approve format and allocator. No code is recycled. |

## Branch and scheduling decisions

| Source | Decision still needed | Schema/workflow impact |
| --- | --- | --- |
| FR-ORG-002 | Minimum branch contact/address fields, primary language/name requirements, who can create/archive locations. | Field nullability, public display and ownership. |
| OQ-ORG-001, OQ-ORG-004, OQ-ADM-001 | Status transitions, emergency closures, temporary reopen expectations, branch admin authority. | Proposed lifecycle transition matrix, actor/reason, schedule edit authority. |
| OQ-ORG-001, OQ-FUL-001..004, OQ-OPS-001 | Week start/day numbering, 24-hour/overnight rules, local DST gap/repeated-time handling, service availability, appointment semantics. | Schedule validation, interval precedence, timezone library/rules, conversion to UTC. |
| OQ-ORG-002 / OQ-ORG-004 | What branch-specific settings, if any, are truly owned by Organization? | Delivery, order intake, preparation, stock, pricing and provider settings remain in named domains; no generic BranchSetting table. |
| OQ-DATA-001 / OQ-AUD-001/002 | Retention of old schedules/status events and safe review/access. | Archive vs purge, immutable permissions and actor/reason requirements. |

## Explicit proposals not approved

- CustomerProfile has only `user_id` and optional `preferred_branch_id`; no `customer_code`, names, login contact, consent, or derived totals.
- Address minimum is recipient name, country code, city, and address line; postal/floor/apartment/coordinates are optional. A default may be absent; no random fallback is chosen.
- Employee type/status candidates are those in the brief; all remain proposed. `employee_code` needs a confirmed operational need and generator.
- Departments are flat; job positions never grant roles. Employee manager relation is a reporting label only.
- Branch statuses and transition matrix, local schedules, IANA timezone handling, exception precedence, and all lifecycle effects remain provisional.
- CustomerPreference and BranchSetting are evaluated and omitted. No `is_open`, guest identity, tenant, branch pricing, availability, capacity, delivery zone, or payment configuration is stored here.

## Blockers before implementation

1. Resolve or bound OQ-ORG-001..004 and OQ-ADM-001 for customer branch selection, employment/branch scope, and admin authorization.
2. Approve address requiredness, default-address fallback, staff access, and order snapshot fields with Sales/Fulfillment (OQ-FUL-001..004, OQ-SALES-002).
3. Approve employment transitions, code need, history correction/retention, and coordinated Identity effects (OQ-ID-004/006/007, OQ-DATA-001, OQ-AUD-001/002).
4. Approve branch lifecycle transitions, schedule semantics, DST ambiguous/nonexistent local times, and domain-specific availability ownership.
5. Pin PostgreSQL and Prisma versions, timezone data strategy, migration/custom SQL approach, and transaction/concurrency verification before executable models.
6. Define cross-domain contracts for Catalog, Inventory, Procurement, Production, Sales/Orders, Finance, Fulfillment, Loyalty, Notifications, and Audit without importing their future persistence models.

## Phase boundary

Phase 4.3 and later Phase 4.4-4.12 reviews are documentation proposals only. The product/catalog design is available in [Phase 4.4](../products-customization/README.md), and the consolidated [Phase 4.12 review](../final-review/README.md) records cross-domain dependencies. Database integration remains later roadmap work and is not authorized by these documents.
