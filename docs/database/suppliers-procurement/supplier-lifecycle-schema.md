# Supplier Lifecycle and Status History

> **Status: Proposed transitions.** Supplier onboarding and suspension authority remain open under OQ-PROC-001.

## SupplierStatusHistory (`supplier_status_history`)

Append-only transition evidence: `id uuid PK`; `supplier_id uuid NOT NULL`; `previous_status text NULL` for first state; `new_status text NOT NULL`; `effective_at timestamptz NOT NULL`; `actor_user_id uuid NULL` for controlled system actions only; `reason text NULL`; `created_at timestamptz NOT NULL DEFAULT now()`. FKs to Supplier and Phase 4.2 User use RESTRICT. Index `(supplier_id,effective_at DESC,id)`. Insert the event with the Supplier status update in one transaction. Restrict history update/delete in future database grants.

## Candidate transitions

| From | To | Proposed precondition and effect |
| --- | --- | --- |
| none | `PENDING_APPROVAL` | Supplier profile created; unavailable for PO submission. |
| `PENDING_APPROVAL` | `ACTIVE` | Authorized supplier/onboarding approval; required documents or checks are owner-defined. |
| `PENDING_APPROVAL` | `ARCHIVED` | Duplicate/incomplete record withdrawn with reason; no historical commercial record is erased. |
| `ACTIVE` | `SUSPENDED` | Authorized risk/quality/commercial action with reason; blocks new PO submission and new price approval under proposed policy. |
| `SUSPENDED` | `ACTIVE` | Explicit reviewed reactivation and required checks; not automatic on time expiry. |
| `ACTIVE` or `SUSPENDED` | `ARCHIVED` | Authorized retirement after outstanding obligations are reviewed. |
| `ARCHIVED` | `PENDING_APPROVAL` | Optional restoration through a new reviewed transition; never silently set directly to Active. |

Transition values and permissions are proposals, not approved policy. Supplier state is separate from PurchaseOrder/revision state. Suspension does not automatically cancel an approved/committed PO, a pending delivery, accepted goods, open discrepancy, return, invoice, or payable. The buyer must explicitly resolve or cancel the outstanding commitment under its own policy. Existing history remains visible to authorized users.

Supplier suspension may prevent new drafts from being submitted and new revisions from being committed; whether already-drafted POs can still be submitted, or existing contracts allow further receipts, requires OQ-PROC-001 owner policy. A change to Supplier status and append-only history is atomic; concurrent changes lock Supplier row and compare expected old status/version. Avoid cascade deletion from Supplier to contacts, addresses, documents, prices, or purchasing facts.

**Sensitivity/trace:** Supplier operational/legal metadata and actor/reason fields are confidential business data. Restrict access and audit sensitive views/updates. FR-PROC-001/004; WF-008/009; BR-AUD-001; OQ-PROC-001, OQ-DATA-001, OQ-AUD-001/002.

