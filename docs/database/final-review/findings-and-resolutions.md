# Database design findings and resolutions

Severity meanings: CRITICAL blocks any safe path; HIGH blocks an affected feature/schema until resolved; MEDIUM requires resolution or explicit accepted deferral before the affected migration; LOW is a consistency or maintainability improvement.

| ID | Severity | Area / evidence | Finding and impact | Resolution or recommendation | Status / blocks |
|---|---|---|---|---|---|
| F-001 | HIGH | ERDs and dictionaries | Sales ERD used undeclared MEDIA_ASSET; target could not be traced to a canonical owner | Repointed to shared File and FileVersion; Sales attachment semantics remain domain-owned | Documentation corrected; migration waits for File approval |
| F-002 | HIGH | Inventory ERD | EMPLOYEE alias did not match Organization entity | Repointed to EmployeeProfile | Documentation corrected; no runtime effect |
| F-003 | MEDIUM | Product/procurement/order/fulfillment files | Storage metadata was repeated or had inconsistent targets | Consolidated storage pointer/version/scan metadata into File/FileVersion; retained ProductMedia/SupplierDocument/PurchaseOrderAttachment/OrderDocument/ProofOfDelivery purpose | Proposed reconciliation; validate source fields before schema |
| F-004 | MEDIUM | Phase 4.9/4.10 dictionaries | Repeated markdown header rows were counted as candidate entities | Excluded headers; corrected counts: 42 for Phase 4.9 and 42 for Phase 4.10 | Resolved; 327 distinct model names |
| F-005 | HIGH | Scoped authorization design | UserRoleAssignment can point to Branch while Identity precedes Organization | Stage branch FK/constraint after Branch exists; keep BUSINESS grants valid and scope server-validated | Proposed; Phase 7/9 dependency gate |
| F-006 | MEDIUM | Source dictionaries and physical field detail | Field atomicity differs; some types, null/defaults, scale, or lifecycle are unspecified | Preserve source detail and label missing facts incomplete; do not invent | Open; complete before affected migration |
| F-007 | HIGH | Business open questions | 59 source OQs affect identity, price/tax, stock, finance, consent, retention, and operations | Preserve IDs/status; owner resolution updates source and trace matrix | Open; domain-specific migrations gated |
| F-008 | HIGH | Platform selection | PostgreSQL/Prisma versions and deployment target are unpinned | Pin and verify compatibility in Phase 5; review custom SQL | Open; executable schema validation blocked |
| F-009 | MEDIUM | Domain diagrams | 589 occurrences included repeated assertions | Grouped into 580 unique endpoint/cardinality/meaning assertions with source links | Consolidated; not equivalent to FK validation |
| F-010 | HIGH | Lifecycle/ledger proposals | Cross-table invariants cannot be proven by row checks alone | Pair constraints with owner transaction, locks, idempotency and reconciliation | Proposed; implementation tests required |
| F-011 | MEDIUM | Readiness docs | Prior status said comprehensive review had not been performed | Updated index/readiness/roadmap to identify Phase 4.12 review pending owner approval | Documentation corrected |
| F-012 | HIGH | Prisma feature compatibility | Partial indexes, checks, locks, deferrable constraints and immutability may require custom SQL/version verification | Classify by feature and defer version-specific claims | Open until versions pinned |

## Consolidation history

The Phase 4.11 file fields were reconciled to shared File/FileVersion typed links where specified in updated domain docs. No business requirement ID, OQ status, runtime code, or database artifact was deleted or changed.

