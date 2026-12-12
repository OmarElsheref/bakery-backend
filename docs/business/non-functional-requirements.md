# Non-Functional Requirements

All requirements below are **PROPOSED** unless explicitly marked otherwise. The Phase 3.1 brief establishes concerns and conventions but does not provide numeric capacity, service-level, performance, recovery, or retention targets. Those targets must be approved before they are used as contractual acceptance criteria.

| ID | Class | Area | Requirement / acceptance intent |
| --- | --- | --- | --- |
| NFR-SEC-001 | PROPOSED | Security | Use least privilege, default-deny authorization, server-side validation, and explicit resource ownership checks for protected operations. |
| NFR-SEC-002 | PROPOSED | Security | Store password verifiers using a reviewed, modern password-hashing algorithm; never log or return passwords, tokens, payment secrets, or recovery secrets. |
| NFR-SEC-003 | PROPOSED | Security | Protect administrative and financial operations with role/permission checks, branch scope, and audit records. |
| NFR-SEC-004 | PROPOSED | Privacy | Collect only data needed for a stated purpose; define consent, retention, correction, export, and deletion policies before launch. |
| NFR-SEC-005 | PROPOSED | Security | Use TLS in deployed environments, reviewed secret management, secure headers, abuse controls, and a documented incident response process. Existing backend security middleware is already present; these controls do not replace deployment hardening. |
| NFR-PERF-001 | PROPOSED | Performance | Public catalog and home content should be paginated/bounded and use query patterns that avoid unbounded scans or N+1 loads. Numeric latency and throughput targets are TBD. |
| NFR-PERF-002 | PROPOSED | Performance | Search, report, and media workloads should have explicit bounds, indexes, and timeouts selected from measured usage. |
| NFR-SCALE-001 | PROPOSED | Scalability | Preserve a deployable modular monolith; scale the API process and database using measured demand before considering service extraction. |
| NFR-MAINT-001 | PROPOSED | Maintainability | Keep business ownership inside bounded modules with explicit contracts, consistent API errors, localized messages, and documented decisions. |
| NFR-DATA-001 | PROPOSED | Data integrity | Enforce identity, ownership, uniqueness, referential integrity, and business invariants at the authoritative server/database boundary. |
| NFR-DATA-002 | PROPOSED | Data integrity | Preserve historical order prices, option selections, recipe/cost references, and payment events needed to explain past transactions. |
| NFR-CONC-001 | PROPOSED | Concurrency | Protect stock, coupon, loyalty, and payment transitions from concurrent duplicate or overselling operations using transactions, constraints, locking/versioning, or an approved equivalent. |
| NFR-TX-001 | PROPOSED | Consistency | Define transaction boundaries per use case; related stock reservation/order/payment facts must not be partially committed without a documented recovery path. |
| NFR-IDEMP-001 | PROPOSED | Reliability | Use idempotency keys or equivalent deduplication for checkout submission, provider callbacks, refunds, stock movements, and other retryable sensitive commands. |
| NFR-LOG-001 | APPROVED | Logging | Preserve the existing structured Pino logging, safe redaction, and server-generated request tracking. |
| NFR-LOG-002 | PROPOSED | Auditability | Keep business audit history separate from operational logs; record actor, action, target, branch scope, time, and relevant before/after facts without recording secrets. |
| NFR-LOC-001 | APPROVED | Localization | Preserve the current API `LocalizedMessage` object with `en` and `ar`; do not collapse public messages into one string. |
| NFR-API-001 | APPROVED | API consistency | Preserve existing global API prefix, URI versioning, validation/error behavior, response conventions, and pagination contracts. |
| NFR-ERR-001 | APPROVED | Error handling | Keep safe centralized exception handling and avoid returning stack traces, raw provider errors, or internal details. |
| NFR-BACKUP-001 | PROPOSED | Recovery | Define encrypted backups, restore exercises, retention, recovery-point objective, and recovery-time objective. Numeric RPO/RTO targets are TBD. |
| NFR-TEST-001 | PROPOSED | Testing | Require unit tests for domain rules, integration tests for database transactions, E2E tests for public journeys/authorization, and concurrency/idempotency tests for sensitive paths. |
| NFR-AVAIL-001 | PROPOSED | Availability | Define availability target, maintenance policy, graceful degradation, and customer communication rules; no uptime guarantee is approved. |
| NFR-MON-001 | PROPOSED | Monitoring | Monitor request health, dependency health, queue/provider outcomes if later introduced, and business-critical failure rates without exposing customer data. Thresholds and tooling are TBD. |
| NFR-DEP-001 | PROPOSED | Deployment | Use repeatable reviewed configuration, migrations, health probes, staged rollout/rollback, secret injection, and environment separation. No CI/CD platform is selected. |
| NFR-MEDIA-001 | PROPOSED | Media | Validate type/size, isolate user uploads, scan where appropriate, and use controlled object storage/CDN only after retention and provider decisions. |

## Acceptance notes

- Existing framework-level behavior can be treated as a current implementation constraint, but a future business feature still needs feature-specific threat, privacy, and performance review.
- Performance acceptance must use approved targets and a representative dataset; do not invent fixed latency numbers in a test plan.
- Recovery acceptance must include restore verification, not only successful backup creation.
- Audit records must be append-oriented and access-controlled. Whether they must be immutable or retained for a statutory period is an open decision.
- Localization should cover validation, business errors, user-facing notifications, and content requirements; language selection behavior beyond the current both-languages API contract needs frontend/product confirmation.
