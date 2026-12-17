# Authorization and security

Reuse Phase 4.2 dynamic RBAC and existing permission families such as marketing.manage, loyalty.operate, finance.read, finance.execute and finance.approve. Names and bundles in the existing matrix are proposals, not new approvals. Every action intersects permission, customer ownership, branch/resource scope and active employment eligibility where applicable. No role names or tenant scope are introduced.

| Action | Candidate existing grant / decomposition | Scope/control |
|---|---|---|
| Manage/publish campaign | marketing.manage / marketing.campaign.publish | Business scope; publication audited and possibly separated from authoring. |
| Manage/publish promotion versions/actions/stacking | marketing.manage / promotion.publish | Immutable version; caps and allowed actions reviewed. |
| Manage coupon definitions/generate/deactivate codes | marketing.manage / coupon.manage, coupon.issue | Private codes never displayed after issuance; branch scope as defined. |
| View coupon usage and marketing reports | reports/marketing.read | Need-to-know branch/campaign scope; masked customer data. |
| Manage segments/read memberships | marketing.manage / segment.membership.read | Purpose limit, no protected traits; customer labels not exposed without need. |
| Manage loyalty program/earning/redemption/tier rules | loyalty.operate / loyalty.program.manage | Versioned publication and audit; customer cannot edit terms. |
| View loyalty account/history | loyalty.operate or customer-owned loyalty read | Customer sees own account; staff scoped and purpose-limited. |
| Request/approve points adjustment | loyalty.adjust.request / loyalty.adjust.approve | Separate actor; reason required; no self-approval. |
| Manage rewards and redemption | loyalty.operate / reward.manage | Validate points and branch/product availability; no duplicate redemption. |
| Manage referral / review fraud | marketing.manage / referral.review | Restricted identities; reasoned review; no invasive tracking. |
| Manage gift-card configuration/issue | finance approval + giftcard.manage (proposed) | Conditional capability; Finance/Legal approval and verified payment required. |
| Approve gift-card adjustment | finance.approve / giftcard.adjust.approve (proposed) | Independent approval, no direct balance edit. |
| Export marketing/loyalty reports | reports.marketing.export (proposed) | Explicit export scope, masking, audit and retention. |

Customer ownership is checked on every loyalty, reward and code resource; UUIDs and code identifiers are not authorization. Never expose segment inference or private coupon/gift-card secrets through customer APIs. Use least privilege, rate limits, safe errors, secret-manager references and immutable audit. OQ-ORG-004, OQ-MKT-003, OQ-DATA-001 and OQ-AUD-001/002 remain open.
