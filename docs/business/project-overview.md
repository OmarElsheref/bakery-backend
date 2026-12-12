# Project Overview

## Purpose

The Batter Half & Co. is a customer-facing bakery and dessert business with one business identity and multiple physical branches. This document set is the working business and architecture reference for future database design, API design, implementation, testing, and operational decisions.

The approved product direction includes a customer application and a full administration dashboard. This does not mean that either frontend, the business API, or the administration workflows have already been implemented. The nine customer screens named in the Phase 3.1 brief are the complete design set currently available. No additional screen designs are assumed. The dashboard is in scope as a product capability, but its detailed screens and workflows have not been supplied.

## Product and operating model

| Topic | Current reference |
| --- | --- |
| Business brand | The Batter Half & Co. |
| Operating model | One business operating multiple branches; no tenant isolation or SaaS subscriptions |
| Customers | Guests may browse public content and products; protected shopping features require authentication |
| Staff | Proposed role-based access with branch-scoped permissions where relevant |
| Initial currency | EGP is a proposed initial operating currency, not a confirmed accounting or tax decision |
| Public API language contract | English and Arabic fields using the existing `LocalizedMessage` contract |
| Runtime API conventions | Global prefix, URI versioning, centralized validation and exception handling, response envelopes, and pagination already exist in the backend |

## Existing project assessment

The repository was inspected before writing these documents. The table distinguishes verified code from the intended future stack.

| Capability | Assessment |
| --- | --- |
| Runtime and language | Node.js 24.21.0 in the inspected environment; TypeScript uses strict compiler settings |
| Application framework and adapter | NestJS 12 with the Express adapter |
| Application structure | Modular-monolith foundation and shared infrastructure exist; business feature modules have not been implemented |
| API | REST-oriented Nest application, global API prefix, URI versioning, standardized success/error handling, bilingual messages, DTO validation, and pagination exist |
| Logging and request tracking | Pino-based structured logging, server-generated request IDs, asynchronous request context, and safe completion logging exist |
| Security | Helmet, explicit CORS allowlist, rate limiting, request-size limits, proxy configuration, and query-parser restrictions exist |
| API documentation and operations | Swagger/OpenAPI setup, health endpoints, and application lifecycle/graceful shutdown infrastructure exist |
| Database | PostgreSQL is intended, but no connection, schema, migrations, or database client is configured |
| ORM | Prisma is intended for a later phase, but Prisma packages, schema, migrations, and generated client are absent |
| Business APIs and frontends | No customer application, admin dashboard, business controllers, authentication, authorization, payments, inventory, or production implementation is present |

The application-level value and brand remain distinct: `Bakery Backend` is a technical service name used by the current starter; `The Batter Half & Co.` is the approved customer-facing business name. Brand settings may be configurable for this single business without introducing tenant records or tenant middleware.

## Scope of this documentation phase

This phase records approved decisions, design-derived requirements, proposals, constraints, architecture boundaries, conceptual workflows, open questions, and a sequenced roadmap. It does not implement features or settle open decisions by implication. Business rules marked PROPOSED require owner review before they are treated as policy.

The screen mapping is based on the nine screen names and details in the Phase 3.1 brief. No visual mockup or image assets were present in the repository for independent visual inspection. The mapping therefore records only the supplied descriptions and explicitly calls out missing behavior.

## Classification and decision control

Every requirement uses exactly one classification:

- **APPROVED** — explicitly approved in the Phase 3.1 brief.
- **DESIGN_DERIVED** — directly supported by the supplied customer screen and feature descriptions.
- **PROPOSED** — an architectural or business recommendation that has not been approved.
- **TBD** — an unresolved decision that must not be silently assumed.

Stable requirement IDs are defined in [Functional Requirements](functional-requirements.md). Requirement classifications, rule links, screen links, workflow links, and open-question IDs are intended to remain stable as the documents evolve. A later change should update the source requirement and its traceability references together.

## Navigation

- [Business requirements](business-requirements.md)
- [Functional requirements](functional-requirements.md)
- [Non-functional requirements](non-functional-requirements.md)
- [User roles](user-roles.md)
- [Permissions matrix](permissions-matrix.md)
- [Business rules](business-rules.md)
- [Business workflows](business-workflows.md)
- [Screen requirements mapping](screen-requirements-mapping.md)
- [Domain glossary](domain-glossary.md)
- [Open questions register](open-questions.md)
- [System architecture](../architecture/system-architecture.md)
- [Domain boundaries](../architecture/domain-boundaries.md)
- [Module dependency rules](../architecture/module-dependencies.md)
- [ADR 001: single business with multiple branches](../decisions/001-single-business-architecture.md)
- [Development roadmap](../roadmap/development-roadmap.md)
- [Current API and infrastructure notes](../../README.md#swagger-health-checks-and-graceful-shutdown)

## Sources and precedence

The project owner's Phase 3.1 brief is the source for approved business decisions and supplied screen requirements. The existing source code and README are the source for claims about implemented infrastructure. Where a proposed future requirement conflicts with verified code or an approved business decision, the approved decision takes precedence; current implementation remains unchanged until a separately authorized implementation phase.
