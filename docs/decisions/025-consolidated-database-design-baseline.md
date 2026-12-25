# ADR 025: Consolidated database design baseline

- **Status:** Proposed overall; scoped Phase 5.6.1 recommendations FS-001–FS-018 are owner-approved within their recorded limits. This ADR is not Accepted as a whole.
- **Date:** 2026-12-18
- **Scope:** Consolidated review of database design documentation in Phases 4.1-4.11 and proposed handoff to Phase 5
- **Supersedes:** None

## Context

The repository contains database design proposals across ten domain phases plus Phase 4.1 standards. Entity names, relationship references, file metadata, domain ownership, and implementation readiness need a common review point before PostgreSQL and Prisma work. Source documents differ in field-level detail and business open questions remain unresolved. At the time this ADR was drafted, no owner approval was recorded; the later Phase 5.6.1 approval is limited to FS-001–FS-018 and does not close other questions or accept this ADR as a whole.

## Proposed decision

1. Use the [Phase 4.12 final review](../database/final-review/README.md) as the consolidated navigation and review baseline. Source phase documents remain evidence for domain details.
2. Treat 327 distinct model names as logical candidates derived from current dictionaries, not an approved physical table count or launch scope.
3. Treat 580 consolidated relationship assertions as a review index of diagram evidence, not proof that every association is a validated foreign key.
4. Preserve one business with multiple branches, modular-monolith ownership, customer ownership checks, dynamic RBAC, guest browsing, and existing bilingual/versioned API conventions. Do not add tenant IDs, microservices, or distributed infrastructure.
5. Reconcile file storage identity through proposed File/FileVersion records and typed domain attachment records; retain each domain's purpose, access policy, and lifecycle.
6. Keep source OQs, requirement identifiers, and classifications unchanged. The FS-001–FS-018 foundation recommendation set is approved within the separate Phase 5.6.1 record; all other recommendations and unresolved details retain their prior status.
7. Use CONDITIONALLY_READY as the review outcome: the design can be reviewed and bounded Phase 5 planning can proceed after platform choices, while each business schema remains gated by relevant owner decisions and field-level approval.
8. Follow the proposed Phase 5.1-5.12 handoff only after separate owner authorization. This ADR does not authorize Phase 5 implementation.

## Alternatives considered

| Alternative | Reason not selected |
|---|---|
| Treat every dictionary row as an approved production table | Dictionaries include conditional candidates and unresolved decisions. |
| Create all business tables during initial database setup | This couples infrastructure work to unapproved domain policy and creates unnecessary schema. |
| Replace source documents with one invented schema | Source-level gaps make that unsafe; retain traceability and mark missing details incomplete. |
| Promote proposals or close OQs based on this review | No owner approval evidence exists. |

## Consequences and gates

- Final-review entity and relationship registries become canonical indexes; source dictionaries and ERDs remain detailed evidence unless an explicit decision replaces them.
- Two relationship targets are corrected and shared file metadata is reconciled. These documentation changes implement no storage or database behavior.
- Missing field types, precision, defaults, referential behavior, and lifecycle rules remain incomplete and require approval before affected migrations.
- Pin PostgreSQL and Prisma versions and deployment assumptions before schema validation or version-specific compatibility claims.
- Resolve affected OQs before implementing their business entities and invariants. Keep Phase 5 infrastructure separate from later feature schema migrations.
- Build, lint, unit, and E2E results concern current application code; they do not establish PostgreSQL or Prisma correctness.

## Approval record

**Scoped approval recorded:** The owner approved FS-001–FS-018 on 2026-12-24 as stated in the owner-provided Phase 5.6.1 instructions. The approval covers the exact eight-model foundation scope and explicit recommendations/conditions only. It does not constitute acceptance of ADR-025 as a whole: the 327-entity baseline, 580 relationship assertions, cross-domain policies, source OQs, and implementation/environment gates are not collectively approved. The exact foundation residual decisions are listed in [foundation-schema-remaining-decisions.md](../database/final-review/foundation-schema-remaining-decisions.md). ADR status therefore remains **Proposed overall; partially approved scope recorded**, not Accepted.

## Related

- [Phase 4.12 final review](../database/final-review/README.md)
- [Readiness report](../database/final-review/database-design-readiness-report.md)
- [Remaining blockers](../database/final-review/remaining-blockers.md)
- [Phase 5 handoff](../database/final-review/phase-5-handoff.md)
- [Open business questions](../business/open-questions.md)
- [Development roadmap](../roadmap/development-roadmap.md)
