# Customers, Employees, and Branches Database Design — Phase 4.3

> **Status: Proposed design for review.** This is conceptual/logical modeling with illustrative physical details. It does not approve open business policy or create application behavior, executable Prisma schema, or database objects.

**Phase 5.6.1 update:** The owner approved the bounded Branch foundation field set and explicit FS-014–FS-016 directions. The other ten Phase 4.3 entity proposals and all exact branch status/transition details remain proposed or open. See the [final foundation specification](../final-review/foundation-schema-final-specification.md).

## Scope and boundaries

Phase 4.3 designs Customer Management and Organization-owned customer profiles, saved addresses, employee records, organizational catalogues, branch assignments, branches, schedules, and lifecycle evidence. It follows the [Phase 4.1 database standards](../README.md), preserves the approved single-business/multiple-branch architecture, and reuses the unified `User` principal and scoped `UserRoleAssignment` from [Phase 4.2](../identity-authorization/README.md).

There are **11 proposed entities** in this design: `CustomerProfile`, `CustomerAddress`, `EmployeeProfile`, `Department`, `JobPosition`, `EmployeeEmploymentHistory`, `EmployeeBranchAssignment`, `Branch`, `BranchWorkingHour`, `BranchSpecialHour`, and `BranchStatusHistory`. `CustomerPreference` and `BranchSetting` are evaluated but deliberately not added as tables: the former would duplicate Identity/Consent/Engagement data without defined preferences; the latter's switches belong to Sales/Orders or Fulfillment and no typed Branch-owned setting is currently required.

`User` remains the source of identity, login identifiers, language preference, account status, credentials, sessions, and authorization. Employment status is separate from authentication status. Employee branch membership is operational Organization data; a branch-scoped role grant remains an Identity/Authorization fact. Customer and employee profiles can reference the same User when the owner confirms dual-profile policy. No tenant, business, subscription, or guest records are introduced.

## Entity inventory and navigation

1. [Domain overview and design decisions](domain-overview.md)
2. [Customer profile](customer-profile-schema.md)
3. [Saved customer addresses](customer-addresses-schema.md)
4. [Customer preferences decision](customer-preferences-schema.md)
5. [Employee profile](employee-profile-schema.md)
6. [Departments and job positions](departments-job-positions-schema.md)
7. [Reporting hierarchy](employee-hierarchy-schema.md)
8. [Employment history](employment-history-schema.md)
9. [Employee-to-branch assignments](employee-branch-assignments-schema.md)
10. [Branch profile](branch-schema.md)
11. [Recurring working hours](branch-working-hours-schema.md)
12. [Special hours and closures](branch-special-hours-schema.md)
13. [Branch settings decision](branch-settings-schema.md)
14. [Branch lifecycle and status history](branch-lifecycle-schema.md)
15. [Entity dictionary](entity-dictionary.md)
16. [ER diagrams](customers-employees-branches-erd.md)
17. [Constraints and indexes](constraints-and-indexes.md)
18. [Transaction boundaries](transaction-boundaries.md)
19. [Illustrative Prisma models](proposed-prisma-models.md)
20. [Requirements traceability](requirements-traceability.md)
21. [Open decisions and blockers](open-decisions.md)
22. [ADR 004](../../decisions/004-customers-employees-branches-schema.md)

## Decision labels

Existing classifications are preserved. `APPROVED` applies only to the one-business/multiple-branch topology and other explicitly approved source requirements. Profile field choices, address defaults, employment enumerations, schedules, branch lifecycle, and authorization effects remain **PROPOSED** or **TBD** until the owner decides. Suggested values in the phase brief are not silently made business policy.

## Physical-model and implementation limits

PostgreSQL `uuid`, `date`, `time without time zone`, `timestamptz`, `numeric`, `char`, `varchar`, and `text` types are proposed where appropriate. UUIDv7 is a candidate, not an approved generator. Weekly hours are local wall-clock values interpreted using each branch's IANA time-zone name; event instants remain UTC. Partial unique indexes are preferred for active defaults and assignments, but exact Prisma support depends on the eventually pinned major version. Range/exclusion constraints for recurring schedules may need custom SQL or remain transactionally validated.

All code blocks are illustrative documentation only. No schema, migration, table, seed, package, connection, API, or application behavior is added. Profile, branch, schedule, address, and lifecycle data must be implemented only after owner review, privacy/retention decisions, and platform version selection.

### Phase 4.9 forward reference

Phase 4.9 uses the Phase 4.3 Branch, CustomerAddress/OrderAddress boundary, EmployeeProfile, EmployeeBranchAssignment, BranchWorkingHour and BranchSpecialHour as typed references. Fulfillment owns zones, fees, promised slots and handoff; it does not duplicate addresses, branch hours, or employee membership. Local service time retains branch timezone context while committed instants are UTC candidates. OQ-ORG-002..004, OQ-FUL-001..004 and OQ-DATA-001 remain open.

### Phase 4.10 forward reference

Marketing/Loyalty uses `CustomerProfile` and `Branch` as typed owner references for loyalty account ownership, coupon eligibility, branch targeting, and optional reward availability. It does not copy customer identity/address data, create a parallel branch registry, or treat employee branch assignment as permission. Customer ownership, branch scope, and privacy retention remain subject to OQ-ORG-002..004, OQ-MKT-004, and OQ-DATA-001. See [Phase 4.10](../marketing-loyalty/README.md).

### Phase 4.11 forward reference

Phase 4.11 references CustomerProfile for custom requests, favorites, reviews, tickets, notification ownership, and privacy requests; Branch and EmployeeProfile remain Organization-owned. CustomerAddress remains the saved-address source and must not be copied into custom briefs or support data unless a workflow requires an accepted snapshot. Phase 4.3's omitted CustomerPreference table stays omitted; UserConsent remains Identity-owned. BR-CUS-001/BR-ORG-003 and OQ-CUSTOM-001..004, OQ-ENG-001/002, OQ-DATA-001 remain in their source status. See [Phase 4.11](../content-notifications-audit/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.
