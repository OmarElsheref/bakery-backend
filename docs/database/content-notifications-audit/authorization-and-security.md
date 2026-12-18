# Authorization and security

Use Phase 4.2 dynamic RBAC through narrow public contracts. Every request defaults to deny and checks authenticated actor, permission, resource owner, branch scope, resource state, and purpose. EmployeeBranchAssignment proves operational eligibility only; UserRoleAssignment/permission grants are authorization facts. Never trust caller-supplied customer, branch, employee, or actor IDs.

| Capability | Authorization boundary |
|---|---|
| Public content | Published-only, branch/locale fallback; no draft preview |
| Preview/publish content | Separate preview and publish permissions; page scope and audit |
| Custom request | Customer owns read/create; staff permission plus branch scope; internal-note visibility separate |
| Quotation/cost | Prepare, approve, issue, accept, and view-internal-cost are distinct permissions |
| Favorite/review | Authenticated customer owns record; moderation/reply/report are separate staff abilities |
| Notification | Manage template, send transactional, send marketing, view delivery history are distinct; consent re-check |
| Support | Customer ticket ownership; assignment, internal notes, sensitive resource lookup separately scoped |
| File | Access through typed parent relation; scan/classification/visibility check on every request |
| Audit/outbox | Read/review/replay are separate privileged permissions; replay cannot bypass consumer idempotency |
| Settings/privacy | Read/change/approve settings and process/export/delete requests have separate permissions |

Branch queries filter inside the owner module. Internal notes, cost snapshots, tokens, provider events, file storage references, audit exports, and privacy exports require restricted fields/scopes. Sensitive changes emit minimized AuditEvent. Anti-enumeration responses follow existing bilingual exception/security policies. No fixed role list or permission grant is approved here.

**Trace:** FR-ID-004 APPROVED, FR-ORG-003 PROPOSED, BR-CUS-001/BR-ORG-003/BR-AUD-001 PROPOSED, NFR-SEC-001..005; OQ-ADM-001, OQ-ORG-003/004, OQ-AUD-002 OPEN.
