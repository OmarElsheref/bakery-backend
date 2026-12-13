# Identity and Authorization Domain Overview

> **Classification:** Conceptual design. Only existing product direction and requirement rows marked APPROVED/DESIGN_DERIVED are confirmed. Entity and security policies below are proposals unless explicitly labeled otherwise.

## Purpose and boundaries

Identity and Access owns authentication principals, login identifiers, local credentials, verification and recovery proofs, server-tracked sessions, MFA factors, permission definitions/grants, user role assignments, employee invitations, and identity-specific security events. It does not own customer profile attributes, employee employment data, branch records, products, orders, or a general-purpose audit/reporting store.

The application is a NestJS modular monolith. The future Identity module should own writes to these records behind application/domain contracts. Other modules reference the stable `users.id`; they do not read password hashes or token tables. Customer Management and Organization/Branches own their profiles and link each profile to one identity in Phase 4.3. Identity references an Organization-owned `branches.id` only for branch-scoped grants and invitation grants. There is one business; a business-wide scope does not require a `business_id` or `tenant_id` column.

## Current implementation assessment

- The repository contains the documented NestJS infrastructure, API versioning, bilingual response/error contract, validation, request tracking, security middleware, and Vitest scripts.
- PostgreSQL and Prisma remain future roadmap items. Phase 4.1 standards exist. There is no database client, executable Prisma schema, database connection, or migration to validate these proposed models against.
- Existing roadmap Phase 4 is gated database design; Phase 5 is persistence integration. This document set remains scoped to Phase 4.2; the separately proposed profile/branch model is in [Phase 4.3](../customers-employees-branches/README.md).
- The accepted business topology is one business with multiple branches. No tenant IDs, tenant isolation, or SaaS role are modeled.

## Existing requirements and status

| Classification | Identity/access implication |
| --- | --- |
| **APPROVED** | Authentication is required before cart, checkout, order, favorites, and loyalty operations (FR-ID-004). A guest is an unauthenticated visitor, not a persisted role, and may browse public content/products only (FR-ID-005). One business has multiple branches, not tenants (FR-ORG-001; ADR 001). |
| **DESIGN_DERIVED** | Registration collects name, email, phone, password, confirmation, and acceptance of Terms and Privacy Policy; sign-in uses email or phone plus password and presents Remember Me; password recovery is email-based (FR-ID-001..003). Identity stores no password confirmation, and name/profile details stay with the Phase 4.3 profile owners. |
| **PROPOSED** | Revocable server-tracked sessions, normalized identifiers, Argon2id, dynamic RBAC, default-deny, owner/branch checks, privacy-minimized audit/security events (FR-ID-006; NFR-SEC-001..005; NFR-LOG-002; user-roles.md). |
| **TBD** | Verification timing, phone uniqueness, recovery/session durations and rotation, password and MFA policy, consent evidence/version requirements, employee branch assignments, role customization/grant authority, deletion/retention (FR-ID-007; OQ-ID-001..009, OQ-ORG-003/004, OQ-DATA-001, OQ-AUD-001/002). |

## Proposed identity and authorization model

1. `User` is the stable authentication principal. A person may have both customer and employee profiles in future domain tables, and can receive multiple roles. A single `role` or `user_type` column is intentionally absent.
2. `UserIdentifier` stores email/phone identities separately so contact changes can create a new immutable identifier row. Email's login canonical form is case-insensitive. Phone numbers use a canonical E.164 representation. A login-enabled identifier must resolve to at most one user. Whether phone may be shared or used for login stays open.
3. `UserCredential` is an optional one-to-one row. Password hashing material is separated from general profile data and never returned to callers.
4. Sessions and rotating refresh-token records are server-side and revocable. Access JWTs are not persisted by default. Their persistence/revocation mechanics belong to a later authentication implementation decision.
5. Email verification, phone OTP, password reset, MFA, and invitation proofs have separate tables because each has distinct target, entropy, state transitions, and retention.
6. Roles grant a backend-defined permission catalogue through an explicit, auditable relationship. Assignments combine `BUSINESS` or `BRANCH` scope with a target user and role. Resource ownership remains a separate authorization check.
7. Legal documents are immutable by version. `UserConsent` records append decisions and references the version shown when one exists. Contractual acceptance and optional consent are different purposes.
8. `SecurityEvent` contains a narrow allowlist of identity/security facts. It is not a duplicate `AuditLog`; integration with the future central audit owner is by a safe event contract.

## Security evaluation order

Proposed protected-request authorization order:

1. Authenticate the principal and validate current account state.
2. Validate that the server-side session is active and within idle/absolute expiry.
3. Resolve current active roles and permission catalogue entries.
4. Apply deny-by-default: missing, disabled, or deprecated permissions deny access.
5. Match the required permission and its `BUSINESS`/`BRANCH` assignment scope.
6. Independently validate resource ownership (e.g. customer owns the order) and domain-specific constraints.
7. For high-risk changes, enforce grant authority and any separately approved second-approver policy.
8. Record an allowlisted security/audit fact where the event policy requires it.

A role permission answers “may this principal perform this action in this scope?” It does not prove ownership of a specific customer resource. A client-supplied branch ID is a request parameter, never authorization evidence.

## Role and permission catalogue

Dynamic custom roles are **PROPOSED** under OQ-ORG-004. Candidate built-in role codes are `super_admin`, `admin`, `branch_manager`, `inventory_manager`, `purchasing_manager`, `production_manager`, `kitchen_staff`, `order_manager`, `delivery_agent`, `customer_support`, `marketing_manager`, `accountant`, and `customer`. They mirror the current proposed role inventory; they are not approved seed data. `customer` would only grant customer-safe behavior combined with ownership checks. No `guest` role is persisted.

Permissions are defined by controlled backend releases, not arbitrary administrator-created codes. Candidate codes such as `catalog.product.read` and `payments.refund.approve` are illustrative. Decommissioned codes remain identifiable for audit/history but cannot grant new access. Role cloning copies current active permission references into a new role with a distinct code; it does not duplicate permission definitions.

## Data minimization and lifecycle

Store only identity fields needed for authentication and cross-domain linkage. Do not put full names, delivery addresses, employment data, raw request bodies, passwords, OTPs, access tokens, refresh tokens, or TOTP plaintext into event metadata. Device label, parsed user-agent summary, and IP address are optional/highly sensitive session metadata and require a defined purpose and retention period before enabling them.

Disable/suspend/revoke through status transitions and append-only event facts. Do not cascade-delete security history or legal evidence. Anonymization and final deletion must be an explicit process after OQ-DATA-001/OQ-AUD-001 and legal review; identifier reuse is not automatic.

## Entity count and cross-domain dependencies

The detailed design contains 20 Identity/Authorization-owned entities, listed in [the dictionary](entity-dictionary.md). Its cross-domain `branches`, `customer_profiles`, and `employee_profiles` references are proposed in [Phase 4.3](../customers-employees-branches/README.md); the future central audit contract remains separately owned. This Phase 4.2 set does not duplicate those tables or create a general audit table.

## Main design trade-offs

- Separate identifier and credential rows add joins and coordination, but allow verified contact changes and sensitive-field isolation without duplicating the principal.
- Partial unique indexes express “unique among active/login-enabled records” and branch/business duplicate rules precisely, but Prisma may require custom SQL migrations and catalog drift checks.
- Server-tracked sessions enable logout/revocation and device review, but add writes, storage, and privacy responsibilities.
- Append-only events improve traceability but require retention, access, and anonymization decisions; no retention period is invented here.
- Storing role assignment history creates more rows than overwriting a role column, but preserves actor, scope, approval, and revocation evidence.

See [requirements traceability](requirements-traceability.md), [open decisions](open-decisions.md), and [ADR 003](../../decisions/003-identity-authorization-schema.md).
