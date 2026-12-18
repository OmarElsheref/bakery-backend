# Authorization and access matrix

Access is default-deny and evaluated at the owning module boundary. A valid identity, branch assignment, job position or guessed resource ID alone is insufficient.

| Entity/data family | Public guest | Owning customer | Staff | Required scope / notes |
|---|---|---|---|---|
| Published Product/Content | Read published public fields | Same public read | Catalog/content permissions | Never expose draft, internal price/cost or unapproved targets. |
| CustomerProfile/Address | None | Own record only | Explicit customer-support/management permission | Derive owner from authenticated principal; do not trust submitted customer ID. |
| Employee/Branch/Role | Published branch facts only | None | Organization membership and Identity grant | Assignment establishes eligibility, not permission. Role scope is separately enforced. |
| Cart/Order/Quote/Custom request | None | Own records only | Sales/custom permission and branch scope as applicable | Cross-owner command validates scope again. |
| Payment/Refund/Cash | None | Own safe summary/receipt only | Finance permission; separation for approval/settlement | Never expose provider secrets, full callbacks or other customers. |
| Inventory/Production/Procurement | Public availability result only if approved | None | Owner permission plus branch/resource scope | Raw ledger/cost/formulas restricted by job responsibility. |
| Favorites/Reviews | Published content only | Own favorites/reviews and permitted status | Moderation/reply permission | Reporter identity and internal moderation notes are restricted. |
| Notification/DeviceToken | None | Own safe recipient/delivery state | Notifications/Identity operational permission | Token material and destinations are secret-class data. |
| Support ticket/message | None | Own customer-visible messages only | Assigned/branch-scoped support permission | Internal notes and attachments excluded from customer serializers. |
| File/FileVersion | Public only after explicit publish and clean scan | Through owning resource authorization | Specific owner permission and access decision | UUID is never a bearer grant; access is tied to typed owner association. |
| AuditEvent/review/export | None | No direct access by default | Dedicated audit read/export/review grant | Redaction and access-to-audit are themselves reviewed actions. |
| Settings/privacy request | None | Own verified request status | Typed admin/privacy role and possibly dual control | No secret settings; destructive action requires reviewed owner decisions. |

## Authorization checks

1. Resolve actor from Identity principal.
2. Check action permission and any separation-of-duties rule.
3. Resolve target through its owning domain.
4. Verify customer ownership or current branch/resource scope.
5. Check lifecycle state and sensitive-field permission.
6. Emit safe audit evidence for sensitive allowed/denied action when the approved taxonomy requires it.

OQ-ORG-003/004, OQ-ADM-001, OQ-AUD-001/002, OQ-ID-006/007 and OQ-DATA-001 remain gates.
