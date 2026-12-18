# Requirements traceability

Status values below match current source registers. This phase does not change or approve them.

## Functional and business requirements

| ID | Source status | Phase 4.10 coverage |
|---|---|---|
| FR-MKT-001 | DESIGN_DERIVED | Promotion/coupon and curated gift display references; no send or pricing engine implementation. |
| FR-MKT-002 | PROPOSED | Server-side coupon dates, eligibility, item/branch/customer scope and usage limits. |
| FR-MKT-003 | APPROVED | Loyalty access requires authentication; account/resource ownership checks. |
| FR-MKT-004 | PROPOSED | Auditable points ledger and controlled adjustments. |
| FR-MKT-005 | TBD | Stacking, earning/redemption, tiers, expiry, reversal and offer funding/priority remain unresolved. |
| BR-MKT-001 | PROPOSED | Coupon validity/eligibility/limits verified by Marketing at quote and confirmation. |
| BR-MKT-002 | TBD | Stacking, priority and coupon reservation policy remain open. |
| BR-MKT-003 | PROPOSED | Loyalty ledger, no direct balance mutation. |
| BR-MKT-004 | PROPOSED | Scoped authorization and audit for adjustments. |
| FR-SALES-001 | APPROVED | Authenticated cart/checkout/order; points and rewards remain customer-owned. |
| FR-SALES-003..006 | PROPOSED | Quote revalidation, snapshot, independent order/payment lifecycle and typed pricing components. |
| FR-FIN-001 | APPROVED | Cash and online payment exist; no marketing/gift-card settlement rule inferred. |
| FR-FIN-004/005 | PROPOSED | Refund/cash reconciliation and no raw card credentials. |
| FR-FIN-006 | TBD | Currency, tax, capture, refund and cash policy remain open. |
| FR-AN-001/002 | PROPOSED | Read-only marketing/loyalty reports and sensitive-operation audit data requirements. |

## Workflows and screens

| Source | Coverage |
|---|---|
| WF-018 Coupon validation | Server-side eligibility/price calculation, reservation/confirmation/release, concurrency and safe errors. |
| WF-019 Loyalty points/rewards | Authenticated access, ledger earning/redemption/reversal and controlled adjustment. |
| SCR-007 Home | Promotion/banner/offer and curated gift display is DESIGN_DERIVED; no delivery infrastructure. |
| OQ-MKT-001..005 | All remain OPEN — OWNER DECISION REQUIRED; see [open decisions](open-decisions.md). |

## Cross-domain ownership trace

| Owner / dependency | Contract |
|---|---|
| Phase 4.2 Identity | User, scoped RBAC, UserConsent; no duplicated consent/customer auth. |
| Phase 4.3 Customer/Branch | CustomerProfile, EmployeeProfile/assignment and Branch typed refs. |
| Phase 4.4 Catalog | Product, ProductVariant, Category, BranchProduct identity and availability. |
| Phase 4.8 Sales/Pricing | CartCouponApplication input; PriceQuoteComponent and OrderPriceComponent are applied discount snapshots; Order/OrderRevision/OrderCancellation/OrderReturn are commercial facts. |
| Phase 4.9 Finance/Fulfillment | PaymentTransaction/PaymentAllocation/Refund and branch/fulfillment contracts; Gift Card tender remains conditional. |
| Inventory | Product reward availability and reservation through owner command; no copied stock. |
| Engagement/Notifications | Consent/preferences/unsubscribe/delivery remain owner-owned; do not send messages here. |
| Audit/Analytics | Read/review only; no ledger mutation or report API. |

OQ-SALES-001..003, OQ-CAT-001..003, OQ-FIN-001..007, OQ-ORG-002..004, OQ-ENG-002, OQ-DATA-001, OQ-AUD-001/002 and OQ-OPS-001/002 remain open wherever affected. No source classification is changed.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.