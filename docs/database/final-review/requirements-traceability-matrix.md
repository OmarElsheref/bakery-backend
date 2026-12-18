# Requirements and open-question traceability

**Status: consolidated navigation, not a reclassification.** Original identifiers and classifications in source requirements remain authoritative. This matrix does not promote PROPOSED or TBD policy to APPROVED and does not close an open question.

| Source set | Coverage in final review | Status handling |
|---|---|---|
| Business requirements and approved decisions | [Business requirements](../../business/business-requirements.md), [business rules](../../business/business-rules.md), [workflows](../../business/business-workflows.md) | Keep source classifications and approval evidence unchanged. |
| Functional and non-functional requirements | [Functional requirements](../../business/functional-requirements.md), [non-functional requirements](../../business/non-functional-requirements.md) | Registry/source links retained; requirements map to owners, scenarios, and phases. |
| Screens, roles, permissions, glossary | [Screen mapping](../../business/screen-requirements-mapping.md), [roles](../../business/user-roles.md), [permissions](../../business/permissions-matrix.md), [glossary](../../business/domain-glossary.md) | Proposed UI/role/permission semantics remain proposals. |
| Open questions | [Open questions source register](../../business/open-questions.md) | All 59 OQs remain open/TBD as recorded by source; no closure is asserted. |
| Architecture | [System architecture](../../architecture/system-architecture.md), [domain boundaries](../../architecture/domain-boundaries.md), [module dependencies](../../architecture/module-dependencies.md) | Single-business modular monolith and branch scope are preserved. |
| Cross-domain consistency | [30 business scenarios](cross-domain-business-scenarios.md), [source of truth](source-of-truth-matrix.md), [dependency graph](database-dependency-graph.md) | Scenario coverage is design review, not executed test evidence. |

## Domain traceability sources

| Source design | Requirement crosswalk |
|---|---|
| Identity and Authorization | [Phase 4.2 traceability](../identity-authorization/requirements-traceability.md) |
| Customers, Employees and Branches | [Phase 4.3 traceability](../customers-employees-branches/requirements-traceability.md) |
| Products and Customization | [Phase 4.4 traceability](../products-customization/requirements-traceability.md) |
| Suppliers and Procurement | [Phase 4.5 traceability](../suppliers-procurement/requirements-traceability.md) |
| Ingredients and Inventory | [Phase 4.6 traceability](../ingredients-inventory/requirements-traceability.md) |
| Recipes and Production | [Phase 4.7 traceability](../recipes-production/requirements-traceability.md) |
| Cart, Orders and Pricing | [Phase 4.8 traceability](../cart-orders-pricing/requirements-traceability.md) |
| Payments and Fulfillment | [Phase 4.9 traceability](../payments-fulfillment/requirements-traceability.md) |
| Marketing and Loyalty | [Phase 4.10 traceability](../marketing-loyalty/requirements-traceability.md) |
| Content and supporting domains | [Phase 4.11 traceability](../content-notifications-audit/requirements-traceability.md) |

## Open-question coverage

The source register currently contains 59 IDs: OQ-ADM-001; OQ-AUD-001..002; OQ-CAT-001..003; OQ-CUSTOM-001..004; OQ-DATA-001; OQ-ENG-001..002; OQ-FIN-001..007; OQ-FUL-001..004; OQ-ID-001..009; OQ-INV-001..006; OQ-MKT-001..005; OQ-OPS-001..002; OQ-ORG-001..004; OQ-PROC-001..002; OQ-PROD-001..004; OQ-SALES-001..003. Verify each wording, owner, and status in the linked source register before implementation.

