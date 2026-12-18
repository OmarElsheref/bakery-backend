# Consolidated decision register

**Status: proposed recommendations awaiting the project owner's decision.** Existing source ADRs and OQs remain authoritative. Approval evidence is not inferred from a design recommendation. No OQ is closed here.

| Decision area | IDs / related requirements | Existing design direction | Classification and evidence | Affected registry / roadmap | Blocks / owner / recommended next action |
|---|---|---|---|---|---|
| Business topology | ADR-001; OQ-ORG-001..004 | One business, multiple branches; no tenant identifiers | Approved only where ADR/source says approved; retain exact source classification | Branch, scoped records; 9 and dependent phases | No tenancy change; owner confirms branch/pricing semantics. |
| Database conventions | ADR-002; OQ-OPS-001/002 | PostgreSQL and Prisma intended; versions unpinned | Proposed; no owner approval evidence recorded here | All models; 5 onward | Blocks executable schema validation; choose platform and versions. |
| Identity and sessions | ADR-003; OQ-ID-001..009 | Separate user identifiers, credentials, sessions, verification, MFA and recovery | Proposed/TBD per source | Identity; 6 | Blocks affected identity migrations/features; decide login, session and recovery policy. |
| Organization/RBAC | ADR-004/003; OQ-ORG-002..004, OQ-ADM-001 | Branch-scoped placement distinct from role grant; dynamic permissions; scoped grants | Proposed/TBD | Organization, grant entities; 7/9/27 | Branch grant policy and approval/delegation; owner/security approval. |
| Catalog and pricing | ADR-005; OQ-CAT-001..003 | Versioned product configuration, price history, branch offering | Proposed/TBD | Catalog/customization; 10/11/19 | Define branch price, option, allergen and publication policy. |
| Procurement and stock | ADR-006/007; OQ-PROC-001/002, OQ-INV-001..006 | PO/receiving evidence separate from stock ledger; reservations and movements explicit | Proposed/TBD | Procurement/inventory; 12/13/16 | Approval, negative stock, reservation, units, expiry and valuation decisions. |
| Recipe and production | ADR-008; OQ-PROD-001..004 | Released recipe versions and batch actuals; capacity separate from order | Proposed/TBD | Recipe/production; 14/15 | Yield, substitutions, scheduling, costing and capacity policy. |
| Sales and checkout | ADR-009; OQ-SALES-001..003 | Server-owned pricing; immutable confirmed order snapshot; idempotent checkout | Proposed/TBD | Sales; 19/21 | Currency/tax, cart, reservation and order transition policy. |
| Finance and fulfillment | ADR-010..013; OQ-FIN-001..007, OQ-FUL-001..004 | Provider-independent transaction records, idempotent processing, cash custody, capacity reservations | Proposed/TBD | Finance/Fulfillment; 22/23 | Provider, allocation/refund/deposit, tax, cash and delivery decisions. |
| Marketing and stored value | ADR-014..017; OQ-MKT-001..005 | Versioned promotion snapshots, coupon concurrency, loyalty ledger; gift-card boundary conditional | Proposed/TBD | Marketing; 20/25 | Stackability, points, referrals, expiry, consent and stored-value legal review. |
| Content and custom work | ADR-018/019; OQ-CUSTOM-001..004, OQ-ENG-001 | Versioned content and quote acceptance; custom request does not own order/payment | Proposed/TBD | Content/custom; 17/24 | Quote/deposit/cancellation, moderation, feasibility and revision policy. |
| Files, notifications and audit | ADR-020..024; OQ-ENG-002, OQ-DATA-001, OQ-AUD-001/002 | Shared file metadata with typed owner joins; consent distinct from channel preferences; audit/outbox/settings separated | Proposed/TBD | Shared / 26/27 | File safety, consent/channels, audit access, event retention and privacy rules. |

## Open-question inventory (unchanged)

The source register has 59 open question identifiers: OQ-ADM-001; OQ-AUD-001..002; OQ-CAT-001..003; OQ-CUSTOM-001..004; OQ-DATA-001; OQ-ENG-001..002; OQ-FIN-001..007; OQ-FUL-001..004; OQ-ID-001..009; OQ-INV-001..006; OQ-MKT-001..005; OQ-OPS-001..002; OQ-ORG-001..004; OQ-PROC-001..002; OQ-PROD-001..004; OQ-SALES-001..003. All remain open/TBD as in the source; see [open questions](../../business/open-questions.md).

Review source ADRs [001-024](../../decisions/001-single-business-architecture.md) for exact status and rationale. New [ADR-025](../../decisions/025-consolidated-database-design-baseline.md) consolidates review recommendations and awaits owner approval. It supersedes no accepted business decision.

