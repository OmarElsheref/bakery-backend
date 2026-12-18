# Immutable Purchase Order Revisions

> **Status: Proposed full-snapshot revisions.** A submitted revision freezes the exact proposal and authority policy used for that purchase.

## PurchaseOrderRevision (`purchase_order_revisions`)

Each revision is a complete replacement snapshot of the PO terms, not a list of deltas. Proposed attributes:

- Identity: `id uuid PK`; `purchase_order_id uuid NOT NULL`; `revision_number integer NOT NULL`; optional self-FK `revises_revision_id`; `revision_status text NOT NULL` candidate `DRAFT|SUBMITTED|WITHDRAWN|SUPERSEDED`; `change_reason text NULL`; `row_version integer NOT NULL DEFAULT 1`.
- Destination and commercial snapshots: `receiving_stock_location_id uuid NOT NULL` (Phase 4.6 forward reference); supplier name/code, selected supplier contact/address snapshot; `currency_code char(3) NOT NULL`; `payment_terms_snapshot varchar(240) NULL`; `expected_delivery_date date NULL`; supplier reference and bilingual-free commercial/internal notes with separate access controls.
- Immutable totals: `subtotal numeric(22,6) NOT NULL`; `discount_total numeric(22,6) NOT NULL DEFAULT 0`; `shipping_total numeric(22,6) NOT NULL DEFAULT 0`; `tax_total numeric(22,6) NOT NULL DEFAULT 0`; `grand_total numeric(22,6) NOT NULL`; candidate precision only. Tax components may be line-level where supplied. Formula/rounding are not decided.
- Approval/commitment evidence: nullable `purchase_approval_policy_version_id uuid` selected at submission; `created_by_user_id uuid NOT NULL`; `submitted_by_user_id uuid NULL`; `submitted_at timestamptz NULL`; `committed_by_user_id uuid NULL`; `committed_at timestamptz NULL`; `created_at/updated_at timestamptz NOT NULL DEFAULT now()`.

Unique `(purchase_order_id,revision_number)` and `(purchase_order_id,id)`; version number monotonically increases and is allocated while locking the PO. `revises_revision_id` must reference another revision of the same PO. Receiving location must belong to the PO's Branch (composite FK once Phase 4.6 identifies StockLocation). Supplier/branch identity remains stable on the root; changing supplier or branch requires a new PO. Before a revision commits, the destination location can change only by creating another revision. FKs to root, users, policy version and location are RESTRICT.

Row checks require positive revision number, known status, nonnegative totals, `grand_total` consistent with the configured calculation (validated transactionally), submitted actor/time paired, and committed actor/time paired. Draft is mutable with optimistic version; once SUBMITTED, its header and revision items are frozen. Approvals do not mutate terms. `committed_at` records supplier commitment; it can be set only after the exact revision's approvals are complete (or no approval step applies) and the order is explicitly issued. Financial settlement is not represented.

## Revision items and quantity amendment

Every revision contains full `PurchaseOrderRevisionItem` rows; a deleted line is absent from the new revision while the old row remains. Each links to stable `PurchaseOrderItem` identity and freezes ingredient/supplier item, description, purchase/base unit IDs and labels, conversion factor, ordered quantity, price, currency, discount/tax, line total and delivery expectation. Exact terms are detailed in [purchase order items](purchase-order-items-schema.md).

When a new full-snapshot revision replaces a committed proposal, receipt history still references the exact previously committed revision item. A new committed revision cannot reduce a line's authorized total below quantities already accepted or still pending inspection. Rejected quantity must receive an explicit disposition (replacement, approved return/credit path, or authorized remaining-quantity cancellation) before it is removed from the active commitment. This check locks the PO and sums receipt/inspection outcomes in base units. A quantity amendment never deletes accepted receipt evidence. Any tolerance/reconciliation exception needs explicit permission/reason and owner approval under OQ-PROC-002.

## Approval-policy snapshot

At submission, the exact active policy version is selected and stored. The effective threshold steps are instantiated as `PurchaseApproval` rows for this revision. A later policy edit does not change a submitted revision's required authority. If a policy needs emergency revocation, owner must decide whether pending revisions are suspended/re-evaluated; no silent reassignment is assumed.

## PurchaseOrderAttachment

Commercial files are associated with one PO revision through `purchase_order_attachments`: `id uuid PK`, `purchase_order_revision_id uuid NOT NULL`, `attachment_type text NOT NULL`, required `file_id uuid`, optional exact `file_version_id uuid`, `uploaded_by_user_id uuid NULL`, `created_at timestamptz NOT NULL DEFAULT now()`, optional archive/supersedes pointer. Candidate types include supplier quotation, issued PO copy, delivery note, approval support and discrepancy evidence. Central FileVersion owns storage reference, detected MIME, size, and checksum. Candidate uniqueness and access controls require later schema review; FKs RESTRICT; metadata and access are confidential. Attachments do not store binary bytes. Formal supplier invoices and credit notes are Finance-owned, not attachments that create an invoice record.

**Trace:** FR-PROC-002/004; BR-INV-008/009/012; BR-AUD-001; WF-008/009; OQ-PROC-001/002, OQ-ORG-003, OQ-INV-005/006, OQ-FIN-001/002, OQ-AUD-001/002.



Receiving location now targets Phase 4.6 [StockLocation](../ingredients-inventory/stock-locations-schema.md), with Warehouse-to-Branch scope; endpoint ownership and final composite FK require coordinated schema approval.
