# Proposed System Architecture

## Status and scope

This document describes the approved product shape and a **proposed target architecture** for future phases. It does not claim that the customer application, Admin Dashboard, PostgreSQL, Prisma, business modules, authentication, or integrations exist in the current repository.

## Architecture context

```mermaid
flowchart LR
  CustomerApp[Customer Application] --> REST[NestJS REST API]
  AdminApp[Admin Dashboard] --> REST
  REST --> Identity[Identity and Access]
  REST --> Customer[Customer Management]
  REST --> Catalog[Product Catalog]
  REST --> Sales[Sales and Orders]
  REST --> Inventory[Inventory and Production]
  REST --> Branches[Organization and Branches]
  REST --> Shared[Shared Core Infrastructure]
  Sales --> Finance[Finance and Payments]
  Sales --> Fulfillment[Fulfillment]
  Sales --> Marketing[Promotions and Loyalty]
  Procurement[Procurement] --> Inventory
  Production[Production] --> Inventory
  BusinessModules[Business Modules] --> Persistence[PostgreSQL and Prisma - Future]
  Persistence --> Integrations[Payment, Email, SMS, Media and Delivery Integrations - Future]
```

The diagram is a conceptual target, not a verified current dependency graph. The existing backend is the NestJS REST API foundation; future UI clients and persistence/integrations must be added in later authorized phases. The approved topology is one business operating branches, not isolated tenants.

## Verified current foundation

- Node.js 24.21.0 in the inspected environment; strict TypeScript configuration.
- NestJS 12 using the Express adapter.
- Global API prefix and URI versioning.
- Global DTO validation, bilingual exception handling, standardized response formatting, and pagination.
- Pino structured logging, server-generated request IDs, and asynchronous request context.
- Helmet, explicit CORS allowlist, throttling, bounded request bodies, and trusted-proxy configuration.
- Swagger/OpenAPI, liveness/readiness endpoints, and bounded graceful shutdown.
- Vitest unit/integration and E2E configurations.
- PostgreSQL and Prisma are not installed/configured. `src/database/`, `src/integrations/`, and `src/modules/` are reserved; no business module implementation is present.

## Proposed runtime layers

| Layer | Responsibility | Boundary |
| --- | --- | --- |
| Customer Application | Public browsing and authenticated customer journeys. | Calls versioned REST contracts; it does not supply authoritative price, permission, or stock truth. |
| Admin Dashboard | Staff and business administration. | Uses the same API with explicit actor permissions and branch scope. |
| NestJS API / transport | HTTP controllers, validation, serialization, OpenAPI, request correlation. | Translate transport requests to application use cases; do not own cross-domain business policy. |
| Business modules | Domain rules and use cases with clear ownership. | Modules expose explicit contracts; avoid direct access to another module's persistence tables. |
| Shared core infrastructure | Logging, config, security, request context, localization, common API conventions. | Contains reusable technical capabilities; avoid placing business decisions in generic shared utilities. |
| Persistence | Future PostgreSQL database and Prisma integration. | Transaction boundaries are owned by the use case that coordinates the operation. No schema is defined in this phase. |
| External integrations | Future payment, email/SMS, media, and delivery adapters. | Call only through narrow interfaces; validate provider responses and preserve idempotency/correlation. |

## Proposed module topology

The initial module list is: Identity and Access; Customer Management; Organization/Branches; Product Catalog; Procurement; Inventory; Production; Sales/Orders; Finance/Payments; Fulfillment; Marketing/Loyalty; Custom Creations; Engagement/Support; Content Management; Analytics/Audit. A module may initially be a single Nest feature module; do not create extra technical layers without a concrete ownership or testability need.

## Cross-cutting architecture requirements

- Preserve the existing API prefix/versioning and bilingual `LocalizedMessage` response/error contracts (NFR-API-001, NFR-LOC-001).
- The backend is authoritative for price, discount, stock availability, payment verification, and authorization.
- Public endpoints expose only published catalog/content fields. Staff endpoints require permission and branch/resource scope.
- Use a single-business context; represent branches as operating units, not tenants.
- Use explicit module contracts for cross-domain use cases. The caller may not issue unreviewed writes to another module's store.
- Keep transactional work in the same process and database transaction where consistency is required. Do not introduce distributed transactions, brokers, microservices, or external monitoring without a demonstrated requirement.
- Keep operational logs, audit history, and financial ledgers distinct; each has different access and retention requirements.

## Consistency and transactions

Conceptually, a use case such as checkout coordinates pricing, stock reservation, order creation, and payment initiation. The future implementation must decide which facts commit atomically in PostgreSQL and which external side effects require an outbox/retry/reconciliation strategy. A database transaction cannot roll back a provider charge already executed. The owner should approve reservation timing, payment capture timing, idempotency behavior, and failure recovery before those use cases are implemented.

Other important consistency boundaries include goods receipt plus stock movement, production consumption plus output, branch transfer dispatch/receipt, loyalty ledger plus redemption, and refund plus order/cancellation history. These are design obligations, not schema decisions made here.

## Security and deployment boundary

The existing application has security middleware and health/lifecycle infrastructure, but production identity/authorization, database secrets, TLS termination, deployment topology, backup/restore, and monitoring arrangements remain future work. Swagger is disabled by default in production and production configuration rejects public enablement until a protected access strategy is reviewed.
