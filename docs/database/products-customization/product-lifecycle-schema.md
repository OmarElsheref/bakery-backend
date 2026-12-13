# Product Lifecycle and Status History

> **Status: Proposed lifecycle.** Status strings and transition policy require owner acceptance.

## Product lifecycle

Candidate Product states are `DRAFT`, `PUBLISHED`, `UNPUBLISHED`, `ARCHIVED`. Category and reusable catalogue definitions have their own lifecycle; a variant can be active/archived independently. Out-of-stock and branch closed are not Product statuses. Status is one current value on Product; transitions are recorded separately. A product may be edited as a draft while an older configuration remains published, if the owner accepts that editorial/configuration separation. Public visibility is derived from Product state plus current configuration, branch offering, and later operational domain results.

Candidate transitions: `DRAFT -> PUBLISHED`; `PUBLISHED -> UNPUBLISHED` or `ARCHIVED`; `UNPUBLISHED -> PUBLISHED` or `ARCHIVED`; `ARCHIVED -> UNPUBLISHED` only through explicit restoration/review. Revisions and statuses may need refinement for a scheduled publish. The transition matrix is not approved. Draft products cannot appear in guest catalog reads. A published transition must pass category/configuration/variant/price/media checks defined by owner policy. Unpublish blocks new catalog selection, but historical order references remain readable.

## ProductStatusHistory (`product_status_history`)

Append-only lifecycle evidence: `id uuid PK`; `product_id uuid NOT NULL`; nullable `previous_status text`; `new_status text NOT NULL`; `effective_at timestamptz NOT NULL`; `actor_user_id uuid` (nullable only for controlled system action); `reason text` (optional, length-bounded); `created_at timestamptz NOT NULL DEFAULT now()`. FK to Product and actor is `ON DELETE RESTRICT`. Index `(product_id, effective_at DESC, id)` for audit timeline; status writes and history insertion occur atomically. Application/transaction validation checks allowed transitions and serializes concurrent updates. Restrict UPDATE/DELETE privileges for this history table when implemented.

## Archive and restoration

Archiving means retired from new public selection; it does not cascade-delete categories, media, tags, versions, price history, variants, bundle references, inventory/recipe records, or historical order references. Product code, slug, and SKU remain reserved unless the owner approves a safe recycle policy (recommended: never recycle). Archive should coordinate with current BranchProduct rows by disabling them atomically or make the Product lifecycle state take precedence; document the chosen operation. Existing orders, production work, or inventory are not automatically canceled or purged. Restoration is a new reviewed transition and must revalidate a current configuration and branch offering; prior historic configuration is not automatically made current.

No cascade from User actor FK to audit history. Actor identity deletion/anonymization must follow Identity/Audit policies without destroying the event. Archive reason may contain business-sensitive details and requires restricted admin access.

**Trace:** FR-CAT-001/006/007; BR-PRC-005; DEC-003/004/008; SCR-007/008/009; OQ-ADM-001, OQ-ORG-002, OQ-DATA-001, OQ-AUD-001/002.

