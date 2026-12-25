# Identity and Authorization Database Design — Phase 4.2

> **Status: Proposed design for review.** This is conceptual/logical database documentation with illustrative physical details. It is not an approved identity policy, executable Prisma schema, migration, or implementation.

**Phase 5.6.1 update:** Owner approval now covers only the seven identity foundation models and explicit FS-001–FS-013 recommendations. This broader 20-entity design and the unresolved identity policies remain proposed. The [final foundation specification](../final-review/foundation-schema-final-specification.md) controls approved fields and open details.

## Scope

This set designs the future Identity, Authentication, Session, Authorization, MFA, Employee Invitation, Legal Consent, and identity Security Event data for the single-business backend. It follows the [Phase 4.1 database standards](../README.md) and preserves the approved single-business/multi-branch architecture. Branch is an operational scope; no tenant identifiers or tenant isolation are introduced.

This phase does not add database configuration or application behavior. Customer and Employee profiles and the Organization-owned Branch model are specified separately in [Phase 4.3](../customers-employees-branches/README.md). This Phase 4.2 set still owns only the common `User` principal, authentication records, and authorization grants; its proposed profile/branch FKs point to those separately owned models. Those Phase 4.3 definitions remain proposals, not implemented tables.

## Proposed entity set

The design contains **20 proposed entities**:

1. User
2. UserIdentifier
3. UserCredential
4. UserSession
5. RefreshToken
6. EmailVerificationToken
7. PhoneVerificationChallenge
8. PasswordResetToken
9. MfaMethod
10. MfaRecoveryCode
11. Role
12. Permission
13. RolePermission
14. UserRoleAssignment
15. EmployeeInvitation
16. EmployeeInvitationGrant
17. LegalDocument
18. LegalDocumentVersion
19. UserConsent
20. SecurityEvent

`Branch`, `Customer`, `Employee`, and central `AuditLog` are external/future domain concepts, not counted in these 20 entities. No generic token table or duplicate central audit table is proposed.

## Navigation

- [Domain overview](domain-overview.md)
- [Identity and identifiers](identity-schema.md)
- [Password credentials](credentials-schema.md)
- [Sessions and refresh tokens](session-schema.md)
- [Verification and recovery](verification-recovery-schema.md)
- [MFA](mfa-schema.md)
- [Roles and permissions](roles-permissions-schema.md)
- [Scoped role assignments](scoped-authorization-schema.md)
- [Employee invitations](employee-invitations-schema.md)
- [Legal documents and consent](legal-consent-schema.md)
- [Security events](security-events-schema.md)
- [Entity dictionary](entity-dictionary.md)
- [ER diagrams](identity-authorization-erd.md)
- [Constraints and indexes](constraints-and-indexes.md)
- [Transaction boundaries](transaction-boundaries.md)
- [Illustrative Prisma fragments](proposed-prisma-models.md)
- [Requirements traceability](requirements-traceability.md)
- [Open decisions and blockers](open-decisions.md)
- [ADR 003: proposed identity and scoped authorization](../../decisions/003-identity-authorization-schema.md)

## Standards and decision labels

All technical choices are **PROPOSED** unless this set explicitly marks an existing requirement **APPROVED** or **DESIGN_DERIVED**. An open question remains **TBD** until the owner decides it. In particular, the attached phase's password limits, token lifetimes, verification gates, MFA policy, and initial role list are recommendations only. Their presence in an example does not approve them.

The logical ID type is PostgreSQL `uuid`, with UUIDv7 proposed. Before implementation, select the minimum PostgreSQL and Prisma versions and one ID-generation authority. Current PostgreSQL `uuidv7()` is available from PostgreSQL 18; the current Prisma ORM v7 reference shows ORM-generated `uuid(7)`. That generation occurs in Prisma, so other writers need a compatible ID source. Neither option has been installed or validated in this repository.

## Documentation-only constraint

Fenced PostgreSQL and Prisma blocks are incomplete illustrations. Do not run them, create `schema.prisma`, or treat their syntax as verified against an installed dependency. Exact token-duration values are marked proposed/TBD. The existing app remains unchanged; Phase 4.3 is a separate design set linked above.

### Phase 4.9 forward reference

The [Payments, Refunds, Fulfillment, and Cash Management design](../payments-fulfillment/README.md) uses Identity's User and dynamic, scoped RBAC contracts for payment/refund approval, fulfillment actions, cash sessions and audit. EmployeeBranchAssignment is eligibility data, not authorization; no fixed roles, credentials or provider secrets are duplicated in Finance/Fulfillment. OQ-ORG-004 and OQ-FIN/FUL/AUD decisions remain open.

### Phase 4.10 forward reference

Marketing/Loyalty uses Identity's `User`, scoped authorization, and `UserConsent` through owner contracts; it does not copy credentials, role grants, or consent history. The only currently approved Phase 4.10 requirement is authenticated access to loyalty (FR-MKT-003); marketing-message consent remains an Identity/Engagement concern and loyalty enrollment does not imply opt-in. OQ-ID-005, OQ-MKT-003, OQ-ENG-002, and OQ-DATA-001 remain open. See [Phase 4.10](../marketing-loyalty/README.md).

### Phase 4.11 forward reference

Content, Custom Creations, Notifications, Support, Files, and Audit reuse Identity User, dynamic UserRoleAssignment/RBAC, authenticated customer mapping, language, and UserConsent. NotificationPreference is only a delivery choice; marketing consent is rechecked against Identity's authoritative consent record. These domains do not copy credentials, legal-document versions, consent evidence, or permission grants. OQ-ID-005/007, OQ-ENG-002, OQ-CUSTOM-004, OQ-AUD-001/002, and OQ-DATA-001 remain open. See [Phase 4.11](../content-notifications-audit/README.md).


### Phase 4.12 cross-domain review

See the [consolidated final review](../final-review/README.md) for canonical entity and relationship registries, shared ownership decisions, and readiness findings. This reference does not change the status of this phase's proposals or open questions.
