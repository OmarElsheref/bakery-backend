# Database design owner approval checklist

Use this checklist at review meetings. Mark an item only when the owner or accountable reviewer gives explicit evidence. A proposal, sample, or passing application build is not approval.

## Architecture and scope

- [ ] Confirm one business with multiple branches; no tenant ID or tenant isolation.
- [ ] Confirm NestJS modular monolith and domain-owned persistence contracts.
- [ ] Review proposed File/FileVersion metadata and consuming-domain ownership.
- [ ] Review phase mapping; confirm infrastructure Phase 5 does not create every business table.
- [ ] Review conditional/deferred entities and rationale in the registry.

## Requirements and entity model

- [ ] Review source classifications without changing stable IDs.
- [ ] Review all 59 open questions and assign an owner and target decision date.
- [ ] Review all 327 candidate entities and source-level completeness gaps.
- [ ] Approve entity scope, keys, data class, branch/customer ownership, lifecycle and history per feature.
- [ ] Review relationship exceptions, optionality, cardinality and referential actions.

## Integrity and operations

- [ ] Approve currency, monetary precision, rounding, tax and invoice boundaries.
- [ ] Approve stock reservation, negative-stock, expiry, unit conversion and valuation policy.
- [ ] Approve recipe release, yield, substitutions, capacity and costing policy.
- [ ] Approve payment providers, callback verification, cash custody, deposits, refunds and settlement.
- [ ] Approve RBAC delegation, branch scope, separation of duties, privacy/retention and audit access.
- [ ] Pin PostgreSQL/Prisma versions and deployment platform.
- [ ] Review custom SQL needs for constraints/indexes, locking and immutable evidence.
- [ ] Approve migration/backfill/restore/recovery procedure and integration-test environment.
- [ ] Review report definitions and accounting/legal sign-off requirements.

## Decision records and release gate

- [ ] Accept, amend, or reject proposed ADR-025 with owner and date.
- [ ] Update source ADR/OQ and affected traceability after decisions.
- [ ] Resolve findings or explicitly accept them with owner, scope and review date.
- [ ] Authorize Phase 5 as a separate implementation task; Phase 4.12 does not start it.

