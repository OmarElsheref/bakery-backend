# ADR 003: Proposed Identity and Authorization Database Design

- **Status:** Proposed overall; selected foundation recommendations FS-001–FS-013 are owner-approved within the Phase 5.6.1 record. This ADR is not Accepted and does not approve the complete identity design.
- **Date:** 2026-12-13
- **Scope:** Phase 4.2 conceptual/logical database design and illustrative physical-model documentation.
- **Decision owner:** Project owner (pending review).

## Context

**Phase 5.6.1 owner approval overlay:** The owner approved bounded recommendations for User, UserIdentifier, UserCredential, Role, Permission, RolePermission and UserRoleAssignment only. Other Phase 4.2 entities and identity policies remain proposed. See the [owner record](../database/final-review/foundation-schema-owner-approval.md) and [final foundation specification](../database/final-review/foundation-schema-final-specification.md).

At the time this Phase 4.2 design was drafted, the repository contained a NestJS modular-monolith foundation and business requirements, but no Prisma schema, PostgreSQL connection, database client, migration, seed data, or identity/authentication behavior. Phase 4.1 documents proposed database conventions. Phase 4.2 defines a reviewable model before the later customer and employee profiles and before database implementation.

The approved architecture is one business with multiple branches. Organization owns branches and employee records; Customer owns customer profiles; Identity owns authentication principals, credentials, sessions, and access assignments. A single person may eventually have both customer and employee profiles. Guest checkout is not a persisted role. Business requirements leave identity proofing, account recovery, session lifetimes, MFA, role policy, invitation approval, legal consent, and audit retention unresolved.

## Proposed decision

For owner review, document a normalized identity and authorization model containing 20 entities: User, UserIdentifier, UserCredential, UserSession, RefreshToken, EmailVerificationToken, PhoneVerificationChallenge, PasswordResetToken, MfaMethod, MfaRecoveryCode, Role, Permission, RolePermission, UserRoleAssignment, EmployeeInvitation, EmployeeInvitationGrant, LegalDocument, LegalDocumentVersion, UserConsent, and SecurityEvent.

The proposed boundaries and safeguards are:

1. Keep one User principal with versioned contact identifiers and an optional local password credential. Customer and Employee profiles remain owned by their future domains and reference the principal; no name, address, employee, or branch master record is pulled into Identity.
2. Store sessions and refresh-token generations separately. Store only token digests, track rotation lineage, and represent idle and absolute expiry independently. Replay handling and concurrency policy remain open.
3. Keep email verification, phone challenges, and password-reset proofs as separate purpose-bound records that refer to the exact identifier they target. Single-use rules and expirations remain policy decisions.
4. Model optional MFA methods and one-time recovery codes separately. TOTP seed encryption/key management, MFA requirements, and recovery policy require security and owner review.
5. Represent permissions as backend-defined capabilities, roles as bundles, and user-role assignments as explicit business- or branch-scoped records. A branch FK belongs to the future Organization model. Do not add tenant IDs or a Guest role. Role names, scope policy, permission catalogue, custom-role rules, and grant authority remain proposals.
6. Represent employee invitation grants, immutable legal-document versions, append-only user consent evidence, and security-domain events explicitly. Keep central cross-domain audit ownership and retention policy open.
7. Use relational FKs/checks/unique constraints and targeted partial indexes for durable invariants, and use short transactions for state changes and concurrency-sensitive workflows. Advanced PostgreSQL constraints may require custom SQL after platform versions are selected.
8. Include illustrative Prisma fragments only as explanatory documentation. Do not copy them into `schema.prisma` or treat them as executable models.

The detailed entity specifications, ERDs, constraints, transaction boundaries, illustrative Prisma models, traceability, and open-decision register are in [Phase 4.2 documentation](../database/identity-authorization/README.md).

## Alternatives considered

| Choice | Alternative | Reason for proposed direction | Cost or unresolved risk |
| --- | --- | --- | --- |
| One User principal plus domain profiles | Separate authentication user tables per customer and employee | Supports one person holding both profiles and centralizes credentials/session revocation. | Cross-domain lifecycle and account-linking policies still need design. |
| Separate identifier and proof records | Put email, phone, verification, and reset state directly on User | Exact identifier ownership, purpose, expiry, and history are easier to constrain and rotate. | More tables and transactional writes; retention and uniqueness policy need owner approval. |
| Separate session and refresh-token history | Store a single opaque refresh token on User | Supports multiple devices, revocation, and rotation lineage. | Concurrent refresh and replay response can cause false family revocation unless client/server policy is explicit. |
| Explicit role, permission, and scoped-assignment tables | Single role column or permissions embedded in JSON | Supports multiple branch scopes, reviewable grants, and permission catalogue references. | More administration and consistency work; exact roles and policy remain open. |
| Separate consent and security-event records | Reuse generic user metadata or application logs | Preserves explicit versioned consent evidence and security-specific event semantics. | Retention, legal basis, access, central audit integration, and immutability controls remain to be decided. |
| Documentation-only physical examples | Create schema/migrations in Phase 4.2 | Phase 4.2 is design; platform versions and policy decisions are not approved. | The model must be validated against selected PostgreSQL/Prisma versions before implementation. |

## Consequences

### Positive

- Identity has a clear ownership boundary while supporting future customer and employee profiles.
- Authentication proofs, sessions, scoped authorization, consent, and security events have separate lifecycles and constraints.
- Proposed choices are traceable to approved requirements and unresolved OQs without resolving them silently.
- Phase 4.3 profile work can reference a stable proposed principal boundary without defining customer or employee implementation here.

### Negative and operational costs

- The model has 20 entities and requires careful transaction, retention, and access-control design.
- Partial unique indexes, composite ownership constraints, check constraints, and concurrency guarantees may require custom SQL and database-level verification.
- UUID generation, SQL type mappings, case-insensitive email strategy, phone normalization, secret hashing/encryption, and database privileges must be validated against pinned PostgreSQL and Prisma versions.
- Refresh rotation, account enumeration resistance, consent semantics, role authority, invitation approval, and audit retention remain unresolved; implementation must not infer approved values from examples.

## Open matters not decided by this ADR

This ADR does not approve identifier reuse/login policy, proofing order or expiry, password policy, MFA enrollment or requirement, session/token lifetimes, refresh replay/grace behavior, lockout/cooldown, account enumeration behavior, legal text/version semantics, consent withdrawal, staff role catalogue, role customization/grant authority, invitation approval, branch assignment policy, audit-event retention, deletion/anonymization, or customer/employee profile fields. See [open decisions](../database/identity-authorization/open-decisions.md) and [requirements traceability](../database/identity-authorization/requirements-traceability.md).

## Implementation and review

This ADR and its linked documents change documentation only. They do not add packages, application behavior, database configuration, executable Prisma models, migrations, tables, seeds, or records. Before implementation, the owner must review the proposed model and resolve or explicitly defer each blocking policy decision; the project must then select and pin PostgreSQL and Prisma versions and verify custom constraints and indexes against those versions. Phase 4.3 remains a separate future phase for customer and employee profile design.

## References

- [Phase 4.2 identity and authorization database design](../database/identity-authorization/README.md)
- [Phase 4.1 database standards](../database/README.md)
- [ADR 001: single business with multiple branches](001-single-business-architecture.md)
- [ADR 002: proposed database standards](002-database-standards.md)
