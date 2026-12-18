# Requirements and workflow traceability

This crosswalk was checked against the repository's canonical business registers. Status is copied from source; this phase does not approve or close a requirement.

## Direct requirements

| Requirement | Source status | Design coverage |
|---|---|---|
| FR-CUS-001 | PROPOSED | CustomRequest and support ownership reference CustomerProfile/User; collect minimum necessary data |
| FR-CUS-002 | PROPOSED | Custom fulfillment may reference CustomerAddress through an owner reference; no duplicate addresses/default policy |
| FR-CUS-003 | DESIGN_DERIVED | CustomerFavorite with authenticated ownership, unique customer/product |
| FR-CUS-004 | PROPOSED | NotificationPreference is only a technical channel/category choice; Identity UserConsent and retention govern permission |
| FR-ID-004 | APPROVED | Favorites, loyalty and customer-owned request/order views require authentication |
| FR-ID-005 | APPROVED | Guest can browse published content/products only; no guest principal or persisted favorite |
| FR-ORG-003 / BR-ORG-003 | PROPOSED | Branch-scoped staff actions validate Organization membership plus Identity RBAC |
| FR-PROD-004 / BR-PROD-005 | PROPOSED | Custom feasibility distinguishes ready stock from made-to-order and uses Production owner assessment |
| FR-FIN-001 | APPROVED | Cash/online payment scope remains Finance-owned; no deposit behavior inferred |
| FR-SALES-001 | APPROVED | Cart/checkout/order remain authenticated; custom conversion calls Sales |
| FR-MKT-003 | APPROVED | Loyalty access is authenticated; not a blanket marketing consent |
| FR-CUSTOM-001 | DESIGN_DERIVED | Home may link to custom quotation journey |
| FR-CUSTOM-002 | PROPOSED | Structured custom brief, versioning and optional File attachments |
| FR-CUSTOM-003 | PROPOSED | Staff quotation, exact-version acceptance, pending Sales conversion proposal |
| FR-CUSTOM-004 | TBD | Expiry, revisions, deposits, cancellation, attachments and schedule remain unresolved |
| FR-ENG-001 | DESIGN_DERIVED | Rating and review counts from approved review versions |
| FR-ENG-002 | DESIGN_DERIVED | Notification indicator only; purpose/channel/consent/delivery unresolved |
| FR-ENG-003 | PROPOSED | Customer support records and controlled communication history |
| FR-CONT-001 | PROPOSED | Authorized home sections, banners, curated collections, brand/feature content |
| FR-AN-001 | PROPOSED | Read-only permission-scoped analytics projections |
| FR-AN-002 | PROPOSED | Business audit evidence for sensitive actions |
| BR-CUSTOM-001 | PROPOSED | Acceptance of quoted terms and required payment are separate state facts |
| BR-CUS-001 | PROPOSED | Customer can access only own profile-related records, favorites, requests, notifications, and tickets |
| BR-AUD-001 / NFR-LOG-002 | PROPOSED | Actor/action/resource/branch/time/reason audit; no secrets; separate from request logs |

## Workflows and screens

| Source | Coverage |
|---|---|
| WF-003 | Public browsing exposes published content/products only; private resources prompt authentication |
| WF-020 | Versioned custom brief, feasibility, quotation, exact-version acceptance, required payment check and conversion boundaries |
| WF-021 | Permission-scoped administration, branch authorization, sensitive audit and review |
| WF-018 / WF-019 | Existing coupon/loyalty owner contracts are linked, not reimplemented |
| SCR-007 | Dynamic home content, banners, collections, promotion display, custom-creation CTA, notification indicator |
| SCR-008 | Catalog uses Catalog-owned ProductMedia/Product; rating aggregate and CustomerFavorite are linked |

## Relevant open questions

OQ-CUSTOM-001..004, OQ-ENG-001/002, OQ-DATA-001, OQ-AUD-001/002, OQ-ADM-001 and OQ-ID-005 remain OPEN/TBD at source. Related OQ-SALES-002/003, OQ-FIN-001..007, OQ-PROD-001..004, OQ-INV-001..006, OQ-FUL-001..004, OQ-MKT-001..005, OQ-ORG-002..004 and OQ-OPS-001/002 continue to constrain the cross-domain contracts.


## Phase 4.12 consolidated traceability

See the [consolidated requirements and open-question matrix](../final-review/requirements-traceability-matrix.md) for cross-domain navigation. This matrix preserves this source's identifiers and classifications; it does not close any open question.